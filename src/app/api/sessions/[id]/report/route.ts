import { NextResponse } from "next/server";
import { withUser } from "@/lib/auth/api";
import { ProgramPausedError, ReportExistsError, SessionNotFoundError, submitReport } from "@/lib/data/reports";
import { reportSchema } from "@/lib/validation/report";

/**
 * POST /api/sessions/:id/report — FR-05 laporan pasca-sesi, memicu FR-06.
 * 201 keputusan progresi · 400 field kosong/tidak valid · 404 bukan milik user ·
 * 409 sudah dilaporkan atau program sedang dihentikan
 */
export const POST = withUser<RouteContext<"/api/sessions/[id]/report">>(async (req, user, ctx) => {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data laporan tidak lengkap", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) },
      { status: 400 },
    );
  }
  try {
    const result = await submitReport(user.id, id, parsed.data);
    return NextResponse.json({ result }, { status: 201 });
  } catch (err) {
    if (err instanceof SessionNotFoundError) return NextResponse.json({ error: "Sesi tidak ditemukan" }, { status: 404 });
    if (err instanceof ReportExistsError) {
      return NextResponse.json({ error: "Sesi ini sudah dilaporkan" }, { status: 409 });
    }
    if (err instanceof ProgramPausedError) {
      return NextResponse.json({ error: "Program sedang dihentikan. Lanjutkan program terlebih dahulu." }, { status: 409 });
    }
    throw err;
  }
});
