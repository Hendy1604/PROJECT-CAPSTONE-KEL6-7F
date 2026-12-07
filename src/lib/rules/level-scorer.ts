import {
  FLAG_ORDER,
  FOCUS_PRIORITY,
  LEVEL_THRESHOLDS,
  RULE_VERSION,
  SCREENING_FLAGS,
  WEEKLY_TEMPLATES,
} from "./config";
import {
  COMPONENTS,
  SCREENING_QUESTIONS,
  type Component,
  type ComponentResult,
  type FitnessResults,
  type Level,
  type LevelResult,
  type SafetyFlag,
  type ScreeningAnswers,
  type SessionType,
} from "./types";

/** Level satu komponen dari nilai tes. Tes dilewati (null) → L1 (konservatif). */
export function scoreComponent(component: Component, value: number | null): Level {
  if (value === null) return 1;
  const { l2, l3 } = LEVEL_THRESHOLDS[component];
  if (value >= l3) return 3;
  if (value >= l2) return 2;
  return 1;
}

/** Flag keamanan dari jawaban skrining (Tabel 5.2), urutan tetap. */
export function deriveFlags(answers: ScreeningAnswers): SafetyFlag[] {
  const set = new Set<SafetyFlag>();
  for (const q of SCREENING_QUESTIONS) {
    if (answers[q]) set.add(SCREENING_FLAGS[q]);
  }
  return FLAG_ORDER.filter((f) => set.has(f));
}

/**
 * Rata-rata level dibulatkan; nilai tepat x,5 dibulatkan KE BAWAH demi keamanan.
 * Dihitung dengan bilangan bulat agar bebas galat floating point:
 * round_half_down(sum / n) = ceil((2·sum − n) / 2n).
 */
export function averageLevel(levels: Level[]): Level {
  if (levels.length === 0) return 1;
  const sum = levels.reduce<number>((a, b) => a + b, 0);
  const n = levels.length;
  const rounded = Math.ceil((2 * sum - n) / (2 * n));
  return clampLevel(rounded);
}

export function clampLevel(value: number): Level {
  if (value <= 1) return 1;
  if (value >= 3) return 3;
  return value as Level;
}

/** Komponen dengan level terendah; seri → urutan FOCUS_PRIORITY. */
export function pickFocus(levels: Record<Component, Level>): Component {
  const min = Math.min(...COMPONENTS.map((c) => levels[c]));
  return FOCUS_PRIORITY.find((c) => levels[c] === min)!;
}

/**
 * Level Scorer (FR-02): hitung level per komponen, level keseluruhan,
 * fokus utama, dan flag keamanan dari hasil assessment.
 */
export function scoreAssessment(input: {
  screening: ScreeningAnswers;
  fitness: FitnessResults;
}): LevelResult {
  const flags = deriveFlags(input.screening);
  const cappedByClearance = flags.includes("needs_clearance");

  const components: ComponentResult[] = COMPONENTS.map((component) => {
    const value = input.fitness[component];
    const measuredLevel = scoreComponent(component, value);
    return {
      component,
      measuredLevel,
      level: cappedByClearance ? 1 : measuredLevel,
      skipped: value === null,
    };
  });

  const measured = Object.fromEntries(
    components.map((c) => [c.component, c.measuredLevel]),
  ) as Record<Component, Level>;

  const overallLevel = cappedByClearance ? 1 : averageLevel(components.map((c) => c.level));

  return {
    ruleVersion: RULE_VERSION,
    components,
    overallLevel,
    // Fokus tetap ditentukan dari hasil tes asli agar bermakna walau level dibatasi.
    focusComponent: pickFocus(measured),
    flags,
    cappedByClearance,
  };
}

/** Ringkasan komposisi sesi per minggu untuk satu level (Tabel 5.3). */
export function weeklySummary(level: Level): Record<Exclude<SessionType, "rest">, number> {
  const counts = { strength: 0, balance: 0, flexibility: 0 };
  for (const s of WEEKLY_TEMPLATES[level]) {
    if (s !== "rest") counts[s] += 1;
  }
  return counts;
}
