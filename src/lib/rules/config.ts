import type { Component, Level, ScreeningQuestion, SafetyFlag, SessionType } from "./types";

/**
 * Rule Config berversi. Setiap perubahan ambang/template WAJIB menaikkan
 * RULE_VERSION agar hasil assessment lama tetap dapat ditelusuri
 * (disimpan di assessments.rule_version).
 */
export const RULE_VERSION = "2026.1";

/**
 * Tabel 5.1 — Ambang level per komponen (draf awal).
 * nilai >= l3 → Level 3, nilai >= l2 → Level 2, selain itu Level 1.
 */
export const LEVEL_THRESHOLDS: Record<Component, { l2: number; l3: number }> = {
  cardio: { l2: 70, l3: 100 }, // jalan di tempat 2 menit (langkah)
  upper_strength: { l2: 10, l3: 20 }, // push-up dinding 30 detik (ulangan)
  lower_strength: { l2: 10, l3: 15 }, // duduk-berdiri kursi 30 detik (ulangan)
  core: { l2: 20, l3: 45 }, // plank lutut (detik)
  balance: { l2: 10, l3: 30 }, // berdiri satu kaki (detik)
  flexibility: { l2: -10, l3: 5 }, // sit and reach (cm, negatif = tidak mencapai ujung kaki)
};

/** Urutan tie-break fokus utama bila ada beberapa komponen dengan level terendah. */
export const FOCUS_PRIORITY: Component[] = [
  "upper_strength",
  "lower_strength",
  "core",
  "balance",
  "flexibility",
  "cardio",
];

/** Tabel 5.2 — Pemetaan jawaban skrining "Ya" ke flag keamanan. */
export const SCREENING_FLAGS: Record<ScreeningQuestion, SafetyFlag> = {
  heart_disease: "needs_clearance",
  chest_pain: "needs_clearance",
  dizziness: "needs_clearance",
  bone_joint_issue: "joint_issue",
  on_medication: "on_medication",
  fell_last_12_months: "fall_history",
};

/** Urutan tetap flag pada output (deterministik). */
export const FLAG_ORDER: SafetyFlag[] = [
  "needs_clearance",
  "joint_issue",
  "on_medication",
  "fall_history",
];

/** Tabel 5.3 — Pola jadwal mingguan per level. Index 0 = Senin … 6 = Minggu. */
export const WEEKLY_TEMPLATES: Record<Level, SessionType[]> = {
  1: ["strength", "rest", "balance", "rest", "strength", "flexibility", "rest"],
  2: ["strength", "balance", "rest", "strength", "flexibility", "strength", "rest"],
  3: ["strength", "balance", "rest", "strength", "flexibility", "strength", "balance"],
};

/** Tabel 5.3 — Durasi sesi (menit) dan dosis per level. */
export const SESSION_DOSAGE: Record<
  Level,
  { minutes: Record<Exclude<SessionType, "rest">, number>; sets: number; reps: number; exercises: number }
> = {
  1: { minutes: { strength: 20, balance: 15, flexibility: 15 }, sets: 2, reps: 8, exercises: 5 },
  2: { minutes: { strength: 30, balance: 20, flexibility: 20 }, sets: 2, reps: 10, exercises: 6 },
  3: { minutes: { strength: 40, balance: 20, flexibility: 20 }, sets: 3, reps: 10, exercises: 7 },
};

/** Durasi tahan (detik) untuk gerakan bertipe tahan, per level. */
export const HOLD_SECONDS: Record<Level, number> = { 1: 20, 2: 30, 3: 40 };

/** Tag yang dikecualikan per flag keamanan (Tabel 5.2). */
export const EXCLUDED_TAGS: Partial<Record<SafetyFlag, string[]>> = {
  joint_issue: ["high_impact", "deep_knee_flexion"],
  fall_history: ["no_support"],
};

/** Tambahan durasi sesi keseimbangan bila ada riwayat jatuh (menit). */
export const FALL_HISTORY_BALANCE_EXTRA_MIN = 5;
