import { NextResponse } from "next/server";
import { withUser } from "@/lib/auth/api";
import { getCurrentPlan } from "@/lib/data/plans";

/** GET /api/plans/current — FR-03: jadwal minggu berjalan (dibuat otomatis bila minggu berganti). */
export const GET = withUser(async (_req, user) => {
  const plan = await getCurrentPlan(user.id);
  if (!plan) return NextResponse.json({ error: "Selesaikan assessment terlebih dahulu" }, { status: 404 });
  return NextResponse.json({ plan });
});
