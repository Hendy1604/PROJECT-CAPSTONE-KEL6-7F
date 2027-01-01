import "server-only";
import { prisma } from "@/lib/db";
import type { Level, TrainingComponent } from "@/lib/rules";

export interface SessionExerciseView {
  id: string;
  orderNo: number;
  exerciseId: string;
  name: string;
  steps: string[];
  safetyNote: string;
  videoUrl: string | null;
  posterUrl: string | null;
  sets: number;
  repsOrSeconds: number;
  isTimed: boolean;
  skipped: boolean;
}

export interface SessionReportView {
  difficulty: "easy" | "ok" | "hard";
  pain: boolean;
  action: "UP" | "DOWN" | "SAME" | "STOP";
  component: TrainingComponent;
  levelBefore: Level;
  levelAfter: Level;
}

export interface SessionDetailView {
  id: string;
  dayOfWeek: number;
  sessionType: "strength" | "balance" | "flexibility";
  focus: TrainingComponent;
  durationMin: number;
  status: "planned" | "done" | "skipped";
  weekNo: number;
  planStatus: "active" | "paused";
  exercises: SessionExerciseView[];
  report: SessionReportView | null;
}

/**
 * Detail satu sesi (FR-04). Kepemilikan dicek lewat weekly_plans.user_id,
 * sehingga sesi milik user lain dianggap tidak ada (404), bukan 403,
 * agar keberadaan data orang lain tidak bocor (NFR-04).
 */
export async function getSessionDetail(userId: string, sessionId: string): Promise<SessionDetailView | null> {
  const s = await prisma.planSession.findFirst({
    where: { id: sessionId, weeklyPlan: { userId } },
    include: {
      weeklyPlan: { select: { weekNo: true, status: true } },
      exercises: { orderBy: { orderNo: "asc" }, include: { exercise: true } },
      report: true,
    },
  });
  if (!s) return null;
  return {
    id: s.id,
    dayOfWeek: s.dayOfWeek,
    sessionType: s.sessionType,
    focus: s.focus as TrainingComponent,
    durationMin: s.durationMin,
    status: s.status,
    weekNo: s.weeklyPlan.weekNo,
    planStatus: s.weeklyPlan.status,
    exercises: s.exercises.map((se) => ({
      id: se.id,
      orderNo: se.orderNo,
      exerciseId: se.exerciseId,
      name: se.exercise.name,
      steps: se.exercise.steps as string[],
      safetyNote: se.exercise.safetyNote,
      videoUrl: se.exercise.videoUrl,
      posterUrl: se.exercise.posterUrl,
      sets: se.sets,
      repsOrSeconds: se.repsOrSeconds,
      isTimed: se.isTimed,
      skipped: se.skipped,
    })),
    report: s.report
      ? {
          difficulty: s.report.difficulty,
          pain: s.report.pain,
          action: s.report.action,
          component: s.report.component as TrainingComponent,
          levelBefore: s.report.levelBefore as Level,
          levelAfter: s.report.levelAfter as Level,
        }
      : null,
  };
}
