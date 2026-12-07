import { NextResponse } from "next/server";
import { withUser } from "@/lib/auth/api";
import { getLatestAssessment } from "@/lib/data/assessments";

/** GET /api/assessments/latest — FR-02: level per komponen, fokus, dan flag. */
export const GET = withUser(async (_req, user) => {
  const assessment = await getLatestAssessment(user.id);
  if (!assessment) {
    return NextResponse.json({ error: "Belum ada assessment" }, { status: 404 });
  }
  return NextResponse.json({ assessment });
});
