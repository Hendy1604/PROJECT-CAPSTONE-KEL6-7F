import { z } from "zod";

/** Body POST /api/sessions/:id/report (FR-05). */
export const reportSchema = z.object({
  difficulty: z.enum(["easy", "ok", "hard"], { error: "Pilih tingkat kesulitan sesi" }),
  pain: z.boolean({ error: "Jawab pertanyaan nyeri" }),
  skippedExerciseIds: z.array(z.string().min(1)).max(20).default([]),
});

export type ReportInput = z.infer<typeof reportSchema>;
