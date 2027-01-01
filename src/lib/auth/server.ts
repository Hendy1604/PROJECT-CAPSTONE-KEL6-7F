import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/db";

/**
 * Konfigurasi Better Auth (K3 Auth Module).
 * - email + password, hash scrypt bawaan
 * - sesi disimpan pada cookie httpOnly
 * - nextCookies() agar Server Action dapat menulis cookie sesi
 */
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    autoSignIn: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 hari
    updateAge: 60 * 60 * 24, // perpanjang sesi sekali per hari
  },
  user: {
    additionalFields: {
      dataConsentAt: { type: "date", required: false, input: true },
    },
  },
  plugins: [nextCookies()],
});
