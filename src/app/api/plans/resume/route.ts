import { NextResponse } from "next/server";
import { withUser } from "@/lib/auth/api";
import { resumeProgram } from "@/lib/data/reports";

/** POST /api/plans/resume — lanjutkan program yang dihentikan, mulai lagi dari L1. */
export const POST = withUser(async (_req, user) => {
  const ok = await resumeProgram(user.id);
  if (!ok) return NextResponse.json({ error: "Program tidak sedang dihentikan" }, { status: 409 });
  return NextResponse.json({ resumed: true });
});
