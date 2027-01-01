import type { Component, MenopausePhase, SafetyFlag, ScreeningQuestion } from "./types";

/** Label Bahasa Indonesia untuk UI. */
export const COMPONENT_LABELS: Record<Component, string> = {
  cardio: "Kardio",
  upper_strength: "Kekuatan atas",
  lower_strength: "Kekuatan bawah",
  core: "Core",
  balance: "Keseimbangan",
  flexibility: "Fleksibilitas",
};

export const FOCUS_LABELS: Record<Component, string> = {
  cardio: "daya tahan kardio",
  upper_strength: "kekuatan tubuh atas",
  lower_strength: "kekuatan tubuh bawah",
  core: "kekuatan core",
  balance: "keseimbangan",
  flexibility: "fleksibilitas",
};

export const FITNESS_TESTS: Record<Component, { test: string; unit: string }> = {
  cardio: { test: "Jalan di tempat 2 menit", unit: "jumlah langkah" },
  upper_strength: { test: "Push-up dinding 30 detik", unit: "ulangan" },
  lower_strength: { test: "Duduk-berdiri kursi 30 detik", unit: "ulangan" },
  core: { test: "Tahan plank lutut", unit: "detik" },
  balance: { test: "Berdiri satu kaki", unit: "detik" },
  flexibility: { test: "Sit and reach", unit: "cm" },
};

export const PHASE_OPTIONS: Record<MenopausePhase, { label: string; hint: string }> = {
  perimenopause: { label: "Perimenopause", hint: "Siklus haid mulai tidak teratur" },
  menopause: { label: "Menopause", hint: "12 bulan tanpa haid" },
  postmenopause: { label: "Pascamenopause", hint: "Lebih dari 1 tahun setelah menopause" },
};

export const SCREENING_TEXT: Record<ScreeningQuestion, string> = {
  heart_disease: "Apakah dokter pernah menyatakan Anda punya penyakit jantung?",
  chest_pain: "Apakah dada terasa nyeri saat beraktivitas fisik?",
  dizziness: "Apakah Anda pernah pusing hingga kehilangan keseimbangan?",
  bone_joint_issue: "Apakah ada masalah pada tulang atau sendi?",
  on_medication: "Apakah Anda rutin minum obat dari dokter?",
  fell_last_12_months: "Apakah Anda pernah jatuh dalam 12 bulan terakhir?",
};

export const FLAG_TEXT: Record<SafetyFlag, string> = {
  needs_clearance:
    "Sebaiknya konsultasi dengan dokter sebelum mulai. Program dibatasi Level 1 dengan intensitas rendah.",
  joint_issue:
    "Gerakan berdampak tinggi dan tekuk lutut dalam dihindari; dipakai varian dengan kursi/dinding.",
  on_medication: "Diskusikan program latihan ini dengan dokter yang meresepkan obat Anda.",
  fall_history: "Latihan keseimbangan memakai varian berpegangan agar lebih aman.",
};

/** Judul sesi di jadwal & halaman sesi. */
export function sessionTitle(type: "strength" | "balance" | "flexibility", focus: string): string {
  if (type === "balance") return "Keseimbangan";
  if (type === "flexibility") return "Fleksibilitas";
  if (focus === "upper_strength") return "Kekuatan tubuh atas";
  if (focus === "lower_strength") return "Kekuatan tubuh bawah";
  return "Kekuatan seluruh tubuh & core";
}

export const SESSION_TYPE_SHORT: Record<"strength" | "balance" | "flexibility", string> = {
  strength: "Kekuatan",
  balance: "Keseimbangan",
  flexibility: "Fleksibilitas",
};
