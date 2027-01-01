/**
 * Tipe data rule engine MBG.
 * Modul rules/ adalah TypeScript MURNI: tanpa akses database, jaringan,
 * Math.random, atau Date, agar hasilnya deterministik (NFR-03).
 */

export const COMPONENTS = [
  "cardio",
  "upper_strength",
  "lower_strength",
  "core",
  "balance",
  "flexibility",
] as const;

export type Component = (typeof COMPONENTS)[number];

export type Level = 1 | 2 | 3;

export const MENOPAUSE_PHASES = ["perimenopause", "menopause", "postmenopause"] as const;
export type MenopausePhase = (typeof MENOPAUSE_PHASES)[number];

export const SCREENING_QUESTIONS = [
  "heart_disease",
  "chest_pain",
  "dizziness",
  "bone_joint_issue",
  "on_medication",
  "fell_last_12_months",
] as const;
export type ScreeningQuestion = (typeof SCREENING_QUESTIONS)[number];

export type ScreeningAnswers = Record<ScreeningQuestion, boolean>;

/** Hasil tes kebugaran; null = tes dilewati. */
export type FitnessResults = Record<Component, number | null>;

export type SafetyFlag = "needs_clearance" | "joint_issue" | "on_medication" | "fall_history";

export type SessionType = "strength" | "balance" | "flexibility" | "rest";

export interface ComponentResult {
  component: Component;
  /** Level murni dari hasil tes. */
  measuredLevel: Level;
  /** Level yang dipakai program (bisa dibatasi oleh flag keamanan). */
  level: Level;
  skipped: boolean;
}

export interface LevelResult {
  ruleVersion: string;
  components: ComponentResult[];
  overallLevel: Level;
  focusComponent: Component;
  flags: SafetyFlag[];
  /** true jika level dibatasi L1 karena flag needs_clearance. */
  cappedByClearance: boolean;
}

/** Komponen yang punya sesi latihan sendiri (kardio hanya input level pada MVP). */
export type TrainingComponent = Exclude<Component, "cardio">;

/** Data latihan yang dibutuhkan Plan Generator (tanpa teks/visual). */
export interface ExerciseInfo {
  id: string;
  component: TrainingComponent;
  level: Level;
  tags: string[];
  priority: number;
  timed: boolean;
}

export interface PlannedExercise {
  exerciseId: string;
  orderNo: number;
  sets: number;
  /** ulangan, atau detik bila isTimed */
  repsOrSeconds: number;
  isTimed: boolean;
}

export interface PlannedSession {
  /** 1 = Senin … 7 = Minggu */
  dayOfWeek: number;
  sessionType: Exclude<SessionType, "rest">;
  /** komponen yang levelnya disesuaikan saat sesi ini dilaporkan */
  focus: TrainingComponent;
  durationMin: number;
  exercises: PlannedExercise[];
}

export interface WeeklyPlanDraft {
  overallLevel: Level;
  sessions: PlannedSession[];
}
