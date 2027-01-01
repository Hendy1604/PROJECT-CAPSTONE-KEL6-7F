import "server-only";
import { prisma } from "@/lib/db";
import { COMPONENTS, type Component, type Level, type ProgressionAction, type TrainingComponent } from "@/lib/rules";
import { getComponentLevels } from "./levels";

export interface WeekConsistency {
  weekNo: number;
  startDate: string;
  planned: number;
  done: number;
  /** 0–100 */
  percent: number;
}

export interface LevelChange {
  date: string;
  component: TrainingComponent;
  action: ProgressionAction;
  levelBefore: Level;
  levelAfter: Level;
}

export interface ProgressView {
  totalDone: number;
  totalReports: number;
  painReports: number;
  currentLevels: Record<Component, Level>;
  initialLevels: Record<Component, Level> | null;
  weeks: WeekConsistency[];
  levelChanges: LevelChange[];
}

/** FR-07: ringkasan progres pengguna (maks. 8 minggu terakhir). */
export async function getProgress(userId: string): Promise<ProgressView> {
  const [plans, reports, firstAssessment, currentLevels] = await Promise.all([
    prisma.weeklyPlan.findMany({
      where: { userId },
      orderBy: { weekNo: "desc" },
      take: 8,
      include: { sessions: { select: { status: true } } },
    }),
    prisma.sessionReport.findMany({
      where: { planSession: { weeklyPlan: { userId } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.assessment.findFirst({ where: { userId }, orderBy: { createdAt: "asc" }, select: { componentResults: true } }),
    getComponentLevels(prisma, userId),
  ]);

  const totalDone = await prisma.planSession.count({ where: { status: "done", weeklyPlan: { userId } } });

  let initialLevels: Record<Component, Level> | null = null;
  if (firstAssessment) {
    const results = firstAssessment.componentResults as unknown as Array<{ component: Component; level: Level }>;
    initialLevels = Object.fromEntries(COMPONENTS.map((c) => [c, results.find((r) => r.component === c)?.level ?? 1])) as Record<
      Component,
      Level
    >;
  }

  return {
    totalDone,
    totalReports: reports.length,
    painReports: reports.filter((r) => r.pain).length,
    currentLevels,
    initialLevels,
    weeks: plans
      .map((p) => {
        const planned = p.sessions.length;
        const done = p.sessions.filter((s) => s.status === "done").length;
        return {
          weekNo: p.weekNo,
          startDate: p.startDate.toISOString().slice(0, 10),
          planned,
          done,
          percent: planned === 0 ? 0 : Math.round((done / planned) * 100),
        };
      })
      .reverse(),
    levelChanges: reports
      .filter((r) => r.action !== "SAME")
      .map((r) => ({
        date: r.createdAt.toISOString(),
        component: r.component as TrainingComponent,
        action: r.action,
        levelBefore: r.levelBefore as Level,
        levelAfter: r.levelAfter as Level,
      }))
      .reverse(),
  };
}
