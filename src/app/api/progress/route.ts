import { NextResponse } from "next/server";
import { withUser } from "@/lib/auth/api";
import { getProgress } from "@/lib/data/progress";

/** GET /api/progress — FR-07: sesi selesai, konsistensi mingguan, perubahan level. */
export const GET = withUser(async (_req, user) => {
  return NextResponse.json({ progress: await getProgress(user.id) });
});
