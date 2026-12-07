import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Format email tidak valid").trim().toLowerCase(),
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 huruf").max(80, "Nama maksimal 80 huruf"),
  email: z.email("Format email tidak valid").trim().toLowerCase(),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter")
    .max(128, "Kata sandi maksimal 128 karakter"),
  consent: z.literal("on", { error: "Anda perlu menyetujui penggunaan data untuk melanjutkan" }),
});
