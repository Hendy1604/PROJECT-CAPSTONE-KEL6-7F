import "server-only";
import { prisma } from "@/lib/db";
import { ensureCurrentPlan } from "./plans";
import {
  scoreAssessment,
  type Component,
  type ComponentResult,
  type Level,
  type LevelResult,
  type SafetyFlag,
} from "@/lib/rules";
import type { AssessmentInput } from "@/lib/validation/assessment";

export class ClearanceRequiredError extends Error {
  constructor() {
    super("Konfirmasi saran konsultasi dokter diperlukan sebelum melanjutkan");
  }
}

export interface AssessmentView {
  id: string;
  createdAt: Date;
  overallLevel: Level;
  focusComponent: Component;
  components: ComponentResult[];
  flags: SafetyFlag[];
  ruleVersion: string;
}

/**
 * Simpan assessment (FR-01), hitung level dengan Level Scorer (FR-02), lalu
 * set level awal tiap komponen di user_component_levels. Semua dalam satu
 * transaksi agar data tidak setengah tersimpan.
 */
export async function createAssessment(userId: string, input: AssessmentInput): Promise<AssessmentView> {
  const result: LevelResult = scoreAssessment({ screening: input.screening, fitness: input.fitness });

  if (result.flags.includes("needs_clearance") && !input.acknowledgedClearance) {
    throw new ClearanceRequiredError();
  }

  const saved = await prisma.$transaction(async (tx) => {
    const assessment = await tx.assessment.create({
      data: {
        userId,
        age: input.profile.age,
        heightCm: input.profile.heightCm,
        weightKg: input.profile.weightKg,
        menopausePhase: input.profile.menopausePhase,
        screeningAnswers: input.screening,
        fitnessResults: input.fitness,
        componentResults: result.components as unknown as object[],
        flags: result.flags,
        overallLevel: result.overallLevel,
        focusComponent: result.focusComponent,
        ruleVersion: result.ruleVersion,
      },
    });

    await tx.user.update({ where: { id: userId }, data: { name: input.profile.name } });

    // Assessment baru = titik awal baru: level komponen di-reset dari hasil tes.
    for (const c of result.components) {
      await tx.userComponentLevel.upsert({
        where: { userId_component: { userId, component: c.component } },
        create: { userId, component: c.component, level: c.level },
        update: { level: c.level, consecutiveEasy: 0, consecutivePain: 0 },
      });
    }
    // FR-03: susun (ulang) jadwal minggu berjalan dari level baru.
    await ensureCurrentPlan(tx, userId, { refresh: true });
    return assessment;
  }, { timeout: 15_000 });

  return {
    id: saved.id,
    createdAt: saved.createdAt,
    overallLevel: result.overallLevel,
    focusComponent: result.focusComponent,
    components: result.components,
    flags: result.flags,
    ruleVersion: result.ruleVersion,
  };
}

/** Assessment terakhir milik user (selalu difilter dengan userId dari sesi). */
export async function getLatestAssessment(userId: string): Promise<AssessmentView | null> {
  const a = await prisma.assessment.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  if (!a) return null;
  return {
    id: a.id,
    createdAt: a.createdAt,
    overallLevel: a.overallLevel as Level,
    focusComponent: a.focusComponent as Component,
    components: a.componentResults as unknown as ComponentResult[],
    flags: a.flags as unknown as SafetyFlag[],
    ruleVersion: a.ruleVersion,
  };
}
