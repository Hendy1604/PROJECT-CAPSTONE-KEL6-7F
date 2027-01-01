import "server-only";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import {
  generateWeeklyPlan,
  type ExerciseInfo,
  type Level,
  type SafetyFlag,
  type TrainingComponent,
} from "@/lib/rules";
import { dayOfWeek, localToday, mondayOf, weeksBetween } from "@/lib/time";
import { getComponentLevels } from "./levels";

type Db = Prisma.TransactionClient;

async function loadCatalog(db: Db): Promise<ExerciseInfo[]> {
  const rows = await db.exercise.findMany();
  return rows.map((e) => ({
    id: e.id,
    component: e.component as TrainingComponent,
    level: e.level as Level,
    tags: e.tags,
    priority: e.priority,
    timed: e.timed,
  }));
}

async function latestFlags(db: Db, userId: string): Promise<{ assessmentId: string; flags: SafetyFlag[] } | null> {
  const a = await db.assessment.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { id: true, flags: true },
  });
  return a ? { assessmentId: a.id, flags: a.flags as unknown as SafetyFlag[] } : null;
}

/**
 * Susun ulang sesi yang masih "planned" pada sebuah rencana mingguan
 * memakai level komponen terbaru. Hari yang sudah selesai dikerjakan
 * tidak disentuh agar riwayat tetap utuh.
 */
export async function rebuildPlannedSessions(db: Db, planId: string): Promise<void> {
  const plan = await db.weeklyPlan.findUniqueOrThrow({
    where: { id: planId },
    include: { sessions: { select: { id: true, dayOfWeek: true, status: true } } },
  });
  const meta = await latestFlags(db, plan.userId);
  const levels = await getComponentLevels(db, plan.userId);
  const draft = generateWeeklyPlan({
    weekNo: plan.weekNo,
    componentLevels: levels,
    flags: meta?.flags ?? [],
    exercises: await loadCatalog(db),
  });

  const lockedDays = new Set(plan.sessions.filter((s) => s.status !== "planned").map((s) => s.dayOfWeek));
  const plannedByDay = new Map(plan.sessions.filter((s) => s.status === "planned").map((s) => [s.dayOfWeek, s.id]));
  const draftDays = new Set(draft.sessions.map((s) => s.dayOfWeek));

  // Hari yang tidak lagi ada di pola baru (mis. level turun) dihapus.
  const stale = [...plannedByDay].filter(([day]) => !draftDays.has(day)).map(([, id]) => id);
  if (stale.length > 0) await db.planSession.deleteMany({ where: { id: { in: stale } } });

  for (const s of draft.sessions) {
    if (lockedDays.has(s.dayOfWeek)) continue;
    const fields = { sessionType: s.sessionType, focus: s.focus, durationMin: s.durationMin };
    const existingId = plannedByDay.get(s.dayOfWeek);
    if (existingId) {
      // Perbarui di tempat agar ID sesi (dan tautan /sesi/:id) tetap sama.
      await db.sessionExercise.deleteMany({ where: { planSessionId: existingId } });
      await db.planSession.update({
        where: { id: existingId },
        data: { ...fields, exercises: { create: s.exercises } },
      });
    } else {
      await db.planSession.create({
        data: { weeklyPlanId: planId, dayOfWeek: s.dayOfWeek, ...fields, exercises: { create: s.exercises } },
      });
    }
  }
  await db.weeklyPlan.update({ where: { id: planId }, data: { overallLevel: draft.overallLevel } });
}

/**
 * Pastikan ada rencana untuk minggu berjalan (dibuat otomatis bila minggu
 * berganti). Setelah assessment baru, rencana minggu ini disusun ulang.
 */
export async function ensureCurrentPlan(
  db: Db,
  userId: string,
  opts: { now?: Date; refresh?: boolean } = {},
): Promise<string | null> {
  const meta = await latestFlags(db, userId);
  if (!meta) return null;

  const monday = mondayOf(localToday(opts.now));
  const last = await db.weeklyPlan.findFirst({ where: { userId }, orderBy: { weekNo: "desc" } });

  // Program sedang dihentikan: jangan buat minggu baru sampai pengguna melanjutkan.
  if (last && last.status === "paused" && !opts.refresh) return last.id;

  if (last && last.startDate.getTime() === monday.getTime()) {
    if (opts.refresh) {
      await db.weeklyPlan.update({
        where: { id: last.id },
        data: { assessmentId: meta.assessmentId, status: "active" },
      });
      await rebuildPlannedSessions(db, last.id);
    }
    return last.id;
  }

  const weekNo = last ? last.weekNo + Math.max(1, weeksBetween(last.startDate, monday)) : 1;
  const plan = await db.weeklyPlan.create({
    data: {
      userId,
      assessmentId: meta.assessmentId,
      weekNo,
      startDate: monday,
      overallLevel: 1,
      status: "active",
    },
  });
  await rebuildPlannedSessions(db, plan.id);
  return plan.id;
}

export interface PlanSessionView {
  id: string;
  dayOfWeek: number;
  sessionType: "strength" | "balance" | "flexibility";
  focus: TrainingComponent;
  durationMin: number;
  status: "planned" | "done" | "skipped";
  exerciseCount: number;
}

export interface CurrentPlanView {
  id: string;
  weekNo: number;
  startDate: string;
  overallLevel: Level;
  status: "active" | "paused";
  todayDayOfWeek: number;
  sessions: PlanSessionView[];
}

/** GET /api/plans/current & halaman /jadwal. */
export async function getCurrentPlan(userId: string, now?: Date): Promise<CurrentPlanView | null> {
  const planId = await prisma.$transaction((tx) => ensureCurrentPlan(tx, userId, { now }), { timeout: 15_000 });
  if (!planId) return null;
  const plan = await prisma.weeklyPlan.findUniqueOrThrow({
    where: { id: planId },
    include: {
      sessions: { orderBy: { dayOfWeek: "asc" }, include: { _count: { select: { exercises: true } } } },
    },
  });
  return {
    id: plan.id,
    weekNo: plan.weekNo,
    startDate: plan.startDate.toISOString().slice(0, 10),
    overallLevel: plan.overallLevel as Level,
    status: plan.status,
    todayDayOfWeek: dayOfWeek(localToday(now)),
    sessions: plan.sessions.map((s) => ({
      id: s.id,
      dayOfWeek: s.dayOfWeek,
      sessionType: s.sessionType,
      focus: s.focus as TrainingComponent,
      durationMin: s.durationMin,
      status: s.status,
      exerciseCount: s._count.exercises,
    })),
  };
}
