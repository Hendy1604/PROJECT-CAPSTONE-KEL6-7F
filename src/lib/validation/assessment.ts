import { z } from "zod";
import { COMPONENTS, MENOPAUSE_PHASES, SCREENING_QUESTIONS } from "@/lib/rules/types";

/**
 * Skema Zod assessment — dipakai bersama oleh klien (wizard) dan server
 * (POST /api/assessments) agar aturan validasi identik di dua sisi.
 */

const num = (min: number, max: number, label: string) =>
  z
    .number({ error: `${label} wajib diisi dengan angka` })
    .min(min, `${label} minimal ${min}`)
    .max(max, `${label} maksimal ${max}`);

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 huruf").max(80, "Nama maksimal 80 huruf"),
  age: num(40, 70, "Usia").int("Usia harus bilangan bulat"),
  heightCm: num(120, 220, "Tinggi"),
  weightKg: num(30, 200, "Berat"),
  menopausePhase: z.enum(MENOPAUSE_PHASES, { error: "Pilih fase menopause Anda" }),
});

export const screeningSchema = z.object(
  Object.fromEntries(
    SCREENING_QUESTIONS.map((q) => [q, z.boolean({ error: "Pilih Ya atau Tidak" })]),
  ) as Record<(typeof SCREENING_QUESTIONS)[number], z.ZodBoolean>,
);

/** Batas wajar tiap tes; null = dilewati. */
const FITNESS_LIMITS = {
  cardio: [0, 400],
  upper_strength: [0, 100],
  lower_strength: [0, 100],
  core: [0, 600],
  balance: [0, 600],
  flexibility: [-40, 40],
} as const;

export const fitnessSchema = z.object(
  Object.fromEntries(
    COMPONENTS.map((c) => {
      const [min, max] = FITNESS_LIMITS[c];
      return [c, num(min, max, "Hasil tes").nullable()];
    }),
  ) as Record<(typeof COMPONENTS)[number], z.ZodNullable<z.ZodNumber>>,
);

export const assessmentSchema = z.object({
  profile: profileSchema,
  screening: screeningSchema,
  fitness: fitnessSchema,
  /** Wajib true bila ada flag needs_clearance (dicek di server). */
  acknowledgedClearance: z.boolean().default(false),
});

export type ProfileInput = z.infer<typeof profileSchema>;
export type AssessmentInput = z.infer<typeof assessmentSchema>;
