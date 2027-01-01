import type { Level } from "./types";

/**
 * Progression Engine (FR-06) — keputusan NAIK/TURUN/TETAP/HENTIKAN dari
 * laporan pasca-sesi. Mengikuti diagram Gambar 3 (System Design Report):
 *
 *   Nyeri = Ya ─┬─ nyeri berturut-turut >= 2 sesi ATAU level sudah L1 → HENTIKAN
 *               └─ selain itu                                        → TURUN 1
 *   Nyeri = Tidak ─┬─ "Terlalu berat"                                → TURUN 1
 *                  ├─ "Pas"                                          → TETAP
 *                  └─ "Terlalu mudah" ─┬─ 2 sesi berturut-turut & < L3 → NAIK 1
 *                                      └─ selain itu                  → TETAP
 *
 * Fungsi murni: tanpa DB/waktu/random (NFR-03). Level dibatasi 1–3, atau
 * maksimum L1 bila pengguna punya flag needs_clearance.
 */

export type Difficulty = "easy" | "ok" | "hard";
export type ProgressionAction = "UP" | "DOWN" | "SAME" | "STOP";

export interface ProgressionInput {
  difficulty: Difficulty;
  pain: boolean;
  /** level komponen saat ini */
  level: Level;
  /** jumlah laporan "terlalu mudah" berturut-turut SEBELUM laporan ini */
  consecutiveEasy: number;
  /** jumlah sesi berturut-turut dengan laporan nyeri SEBELUM laporan ini (lintas komponen) */
  consecutivePain: number;
  /** batas atas level (default 3; 1 bila needs_clearance) */
  maxLevel?: Level;
}

export interface ProgressionResult {
  action: ProgressionAction;
  levelAfter: Level;
  consecutiveEasy: number;
  consecutivePain: number;
  /** true → program dihentikan sementara dan pengguna disarankan ke dokter */
  pauseProgram: boolean;
}

/** Ambang laporan berturut-turut (Gambar 3). */
export const PAIN_STREAK_TO_STOP = 2;
export const EASY_STREAK_TO_LEVEL_UP = 2;

export function decideProgression(input: ProgressionInput): ProgressionResult {
  const maxLevel = input.maxLevel ?? 3;
  const level = Math.min(input.level, maxLevel) as Level;

  if (input.pain) {
    const painStreak = input.consecutivePain + 1;
    if (painStreak >= PAIN_STREAK_TO_STOP || level === 1) {
      return { action: "STOP", levelAfter: level, consecutiveEasy: 0, consecutivePain: painStreak, pauseProgram: true };
    }
    return {
      action: "DOWN",
      levelAfter: (level - 1) as Level,
      consecutiveEasy: 0,
      consecutivePain: painStreak,
      pauseProgram: false,
    };
  }

  if (input.difficulty === "hard") {
    return {
      action: level > 1 ? "DOWN" : "SAME",
      levelAfter: Math.max(1, level - 1) as Level,
      consecutiveEasy: 0,
      consecutivePain: 0,
      pauseProgram: false,
    };
  }

  if (input.difficulty === "ok") {
    return { action: "SAME", levelAfter: level, consecutiveEasy: 0, consecutivePain: 0, pauseProgram: false };
  }

  const easyStreak = input.consecutiveEasy + 1;
  if (easyStreak >= EASY_STREAK_TO_LEVEL_UP && level < maxLevel) {
    return {
      action: "UP",
      levelAfter: (level + 1) as Level,
      consecutiveEasy: 0,
      consecutivePain: 0,
      pauseProgram: false,
    };
  }
  return { action: "SAME", levelAfter: level, consecutiveEasy: easyStreak, consecutivePain: 0, pauseProgram: false };
}
