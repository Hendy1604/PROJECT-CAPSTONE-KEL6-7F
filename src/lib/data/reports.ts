import "server-only";
import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import {
  COMPONENTS,
  decideProgression,
  PAIN_STREAK_TO_STOP,
  type Level,
  type ProgressionAction,
  type SafetyFlag,
  type TrainingComponent,
} from "@/lib/rules";
import type { ReportInput } from "@/lib/validation/report";
import { ensureCurrentPlan, rebuildPlannedSessions } from "./plans";

export class SessionNotFoundError extends Error {}
export class ReportExistsError extends Error {}
export class ProgramPausedError extends Error {}

export interface ReportResult {
  action: ProgressionAction;
  component: TrainingComponent;
  levelBefore: Level;
  levelAfter: Level;
  pauseProgram: boolean;
}

/**
 * FR-05 + FR-06: simpan laporan pasca-sesi lalu terapkan Progression Engine
 * dalam satu transaksi. Satu sesi hanya boleh dilaporkan sekali (409).
 */
export async function submitReport(userId: string, sessionId: string, input: ReportInput): Promise<ReportResult> {
  try {
    return await prisma.$transaction(
      async (tx) => {
        const session = await tx.planSession.findFirst({
          where: { id: sessionId, weeklyPlan: { userId } },
          include: {
            report: { select: { id: true } },
            weeklyPlan: { select: { id: true, assessmentId: true, status: true } },
          },
        });
        if (!session) throw new SessionNotFoundError();
        if (session.report) throw new ReportExistsError();
        if (session.weeklyPlan.status === "paused") throw new ProgramPausedError();

        const component = session.focus as TrainingComponent;
        const assessment = await tx.assessment.findUniqueOrThrow({
          where: { id: session.weeklyPlan.assessmentId },
          select: { flags: true },
        });
        const flags = assessment.flags as unknown as SafetyFlag[];
        const current = await tx.userComponentLevel.findUnique({
          where: { userId_component: { userId, component } },
        });
        const levelBefore = (current?.level ?? 1) as Level;

        // Hitungan nyeri berturut-turut dihitung per SESI (lintas komponen):
        // nyeri di dua sesi berurutan tetap menghentikan program walau
        // komponennya berbeda — penafsiran paling aman dari Gambar 3.
        const recent = await tx.sessionReport.findMany({
          where: { planSession: { weeklyPlan: { userId } } },
          orderBy: { createdAt: "desc" },
          take: PAIN_STREAK_TO_STOP,
          select: { pain: true },
        });
        let painStreak = 0;
        for (const r of recent) {
          if (!r.pain) break;
          painStreak += 1;
        }

        const decision = decideProgression({
          difficulty: input.difficulty,
          pain: input.pain,
          level: levelBefore,
          consecutiveEasy: current?.consecutiveEasy ?? 0,
          consecutivePain: painStreak,
          maxLevel: flags.includes("needs_clearance") ? 1 : 3,
        });

        await tx.sessionReport.create({
          data: {
            planSessionId: session.id,
            difficulty: input.difficulty,
            pain: input.pain,
            action: decision.action,
            component,
            levelBefore,
            levelAfter: decision.levelAfter,
          },
        });
        await tx.planSession.update({
          where: { id: session.id },
          data: { status: "done", completedAt: new Date() },
        });
        if (input.skippedExerciseIds.length > 0) {
          await tx.sessionExercise.updateMany({
            where: { planSessionId: session.id, id: { in: input.skippedExerciseIds } },
            data: { skipped: true },
          });
        }
        await tx.userComponentLevel.upsert({
          where: { userId_component: { userId, component } },
          create: {
            userId,
            component,
            level: decision.levelAfter,
            consecutiveEasy: decision.consecutiveEasy,
            consecutivePain: decision.consecutivePain,
          },
          update: {
            level: decision.levelAfter,
            consecutiveEasy: decision.consecutiveEasy,
            consecutivePain: decision.consecutivePain,
          },
        });

        if (decision.pauseProgram) {
          await tx.weeklyPlan.update({ where: { id: session.weeklyPlan.id }, data: { status: "paused" } });
        } else if (decision.levelAfter !== levelBefore) {
          // Level berubah → sesi yang belum dikerjakan minggu ini disusun ulang.
          await rebuildPlannedSessions(tx, session.weeklyPlan.id);
        }

        return {
          action: decision.action,
          component,
          levelBefore,
          levelAfter: decision.levelAfter,
          pauseProgram: decision.pauseProgram,
        };
      },
      { timeout: 15_000 },
    );
  } catch (err) {
    // Dua laporan bersamaan untuk sesi yang sama → unique constraint.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") throw new ReportExistsError();
    throw err;
  }
}

/**
 * Lanjutkan program setelah dihentikan karena nyeri: semua komponen kembali
 * ke L1 (sesuai konfirmasi pengguna) dan jadwal minggu ini disusun ulang.
 */
export async function resumeProgram(userId: string): Promise<boolean> {
  return prisma.$transaction(
    async (tx) => {
      const plan = await tx.weeklyPlan.findFirst({ where: { userId }, orderBy: { weekNo: "desc" } });
      if (!plan || plan.status !== "paused") return false;
      for (const component of COMPONENTS) {
        await tx.userComponentLevel.upsert({
          where: { userId_component: { userId, component } },
          create: { userId, component, level: 1 },
          update: { level: 1, consecutiveEasy: 0, consecutivePain: 0 },
        });
      }
      await tx.weeklyPlan.update({ where: { id: plan.id }, data: { status: "active" } });
      // Minggu sama → jadwal disusun ulang; minggu sudah berganti → minggu baru dibuat.
      await ensureCurrentPlan(tx, userId, { refresh: true });
      return true;
    },
    { timeout: 15_000 },
  );
}
