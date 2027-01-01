import { NextResponse } from "next/server";
import { withUser } from "@/lib/auth/api";
import { getSessionDetail } from "@/lib/data/sessions";

/** GET /api/sessions/:id — FR-04: gerakan, set × ulangan, langkah, video/poster. */
export const GET = withUser<RouteContext<"/api/sessions/[id]">>(async (_req, user, ctx) => {
  const { id } = await ctx.params;
  const session = await getSessionDetail(user.id, id);
  if (!session) return NextResponse.json({ error: "Sesi tidak ditemukan" }, { status: 404 });
  return NextResponse.json({ session });
});
