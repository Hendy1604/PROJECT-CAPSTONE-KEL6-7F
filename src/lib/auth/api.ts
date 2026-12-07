import "server-only";
import { NextResponse } from "next/server";
import { getSessionUser, type SessionUser } from "./session";

/**
 * Pembungkus Route Handler: tolak request tanpa sesi dengan 401 (NFR-04).
 * user.id dari sesi dipakai untuk memfilter seluruh query data pengguna.
 */
export function withUser<Ctx>(
  handler: (req: Request, user: SessionUser, ctx: Ctx) => Promise<Response>,
) {
  return async (req: Request, ctx: Ctx) => {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Silakan masuk terlebih dahulu" }, { status: 401 });
    }
    return handler(req, user, ctx);
  };
}
