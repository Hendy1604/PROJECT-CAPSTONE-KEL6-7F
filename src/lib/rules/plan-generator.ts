import {
  EXCLUDED_TAGS,
  FALL_HISTORY_BALANCE_EXTRA_MIN,
  HOLD_SECONDS,
  SESSION_DOSAGE,
  WEEKLY_TEMPLATES,
} from "./config";
import { averageLevel } from "./level-scorer";
import {
  COMPONENTS,
  type Component,
  type ExerciseInfo,
  type Level,
  type PlannedExercise,
  type PlannedSession,
  type SafetyFlag,
  type SessionType,
  type TrainingComponent,
  type WeeklyPlanDraft,
} from "./types";

/**
 * Plan Generator (FR-03) — menyusun jadwal mingguan dari level komponen.
 *
 * Aturan (System Design Report §5.1 C):
 * - Pola hari mengikuti level keseluruhan (Tabel 5.3).
 * - Sesi kekuatan ke-1 = komponen kekuatan terlemah (atas/bawah), ke-2 = komponen
 *   kekuatan lainnya, ke-3 = seluruh tubuh + core.
 * - Gerakan difilter berdasarkan level komponen dan tag kontraindikasi,
 *   diurutkan prioritas lalu id, lalu dirotasi menurut nomor minggu.
 * - Deterministik: input sama → output sama (NFR-03).
 */

export interface PlanInput {
  weekNo: number;
  componentLevels: Record<Component, Level>;
  flags: SafetyFlag[];
  exercises: ExerciseInfo[];
}

type ActiveType = Exclude<SessionType, "rest">;

/** Urutan pengisian slot gerakan per jenis sesi/fokus (diulang bila perlu). */
function fillPattern(type: ActiveType, focus: TrainingComponent): TrainingComponent[] {
  if (type === "flexibility") return ["flexibility"];
  if (type === "balance") return ["balance", "balance", "balance", "lower_strength", "core"];
  if (focus === "core") return ["upper_strength", "lower_strength", "core"];
  const other: TrainingComponent = focus === "upper_strength" ? "lower_strength" : "upper_strength";
  return [focus, other, focus, "core", focus, other, "core"];
}

/** Fokus tiap sesi kekuatan sesuai urutan kemunculannya dalam minggu. */
export function strengthFocusOrder(levels: Record<Component, Level>): TrainingComponent[] {
  const weaker: TrainingComponent =
    levels.lower_strength < levels.upper_strength ? "lower_strength" : "upper_strength";
  const other: TrainingComponent = weaker === "upper_strength" ? "lower_strength" : "upper_strength";
  return [weaker, other, "core"];
}

function rotate<T>(items: T[], by: number): T[] {
  if (items.length === 0) return items;
  const k = ((by % items.length) + items.length) % items.length;
  return [...items.slice(k), ...items.slice(0, k)];
}

/** Daftar gerakan yang boleh dipakai untuk satu komponen (sudah terurut & dirotasi). */
export function eligibleExercises(
  component: TrainingComponent,
  level: Level,
  flags: SafetyFlag[],
  exercises: ExerciseInfo[],
  weekNo: number,
): ExerciseInfo[] {
  const excluded = new Set(flags.flatMap((f) => EXCLUDED_TAGS[f] ?? []));
  const list = exercises
    .filter((e) => e.component === component && e.level <= level)
    .filter((e) => !e.tags.some((t) => excluded.has(t)))
    .sort((a, b) => a.priority - b.priority || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return rotate(list, weekNo - 1);
}

function dosageFor(
  type: ActiveType,
  exercise: ExerciseInfo,
  doseLevel: Level,
): Pick<PlannedExercise, "sets" | "repsOrSeconds" | "isTimed"> {
  const d = SESSION_DOSAGE[doseLevel];
  if (exercise.timed) {
    return { sets: 2, repsOrSeconds: HOLD_SECONDS[doseLevel], isTimed: true };
  }
  if (type === "strength") return { sets: d.sets, repsOrSeconds: d.reps, isTimed: false };
  return { sets: 2, repsOrSeconds: d.reps, isTimed: false };
}

export function buildSession(
  dayOfWeek: number,
  type: ActiveType,
  focus: TrainingComponent,
  input: PlanInput,
  overallLevel: Level,
): PlannedSession {
  const { componentLevels, flags, exercises, weekNo } = input;
  const program = SESSION_DOSAGE[overallLevel];
  // Dosis tidak melebihi level komponen fokus agar aman.
  const doseLevel = Math.min(overallLevel, componentLevels[focus]) as Level;

  const queues = new Map<TrainingComponent, ExerciseInfo[]>();
  const pattern = fillPattern(type, focus);
  for (const c of new Set(pattern)) {
    queues.set(c, eligibleExercises(c, componentLevels[c], flags, exercises, weekNo));
  }

  const picked: ExerciseInfo[] = [];
  const used = new Set<string>();
  let idx = 0;
  let sinceLastPick = 0;
  while (picked.length < program.exercises && sinceLastPick < pattern.length) {
    const queue = queues.get(pattern[idx % pattern.length])!;
    const next = queue.find((e) => !used.has(e.id));
    if (next) {
      picked.push(next);
      used.add(next.id);
      sinceLastPick = 0;
    } else {
      sinceLastPick += 1;
    }
    idx += 1;
  }

  let durationMin = program.minutes[type];
  if (type === "balance" && flags.includes("fall_history")) {
    durationMin += FALL_HISTORY_BALANCE_EXTRA_MIN;
  }

  return {
    dayOfWeek,
    sessionType: type,
    focus,
    durationMin,
    exercises: picked.map((e, i) => ({ exerciseId: e.id, orderNo: i + 1, ...dosageFor(type, e, doseLevel) })),
  };
}

/** Level keseluruhan program dari level komponen terkini. */
export function programLevel(levels: Record<Component, Level>): Level {
  return averageLevel(COMPONENTS.map((c) => levels[c]));
}

/** Susun jadwal 7 hari. */
export function generateWeeklyPlan(input: PlanInput): WeeklyPlanDraft {
  const overallLevel = programLevel(input.componentLevels);
  const template = WEEKLY_TEMPLATES[overallLevel];
  const strengthFoci = strengthFocusOrder(input.componentLevels);

  const sessions: PlannedSession[] = [];
  let strengthCount = 0;
  template.forEach((type, i) => {
    if (type === "rest") return;
    let focus: TrainingComponent;
    if (type === "strength") {
      focus = strengthFoci[Math.min(strengthCount, strengthFoci.length - 1)];
      strengthCount += 1;
    } else {
      focus = type;
    }
    sessions.push(buildSession(i + 1, type, focus, input, overallLevel));
  });

  return { overallLevel, sessions };
}
