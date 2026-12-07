import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Pemeriksaan optimistis: halaman aplikasi tanpa cookie sesi langsung
 * diarahkan ke /login. Verifikasi sesi sebenarnya tetap dilakukan di
 * halaman dan endpoint melalui Data Access Layer (lib/auth/session.ts).
 */
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/assessment/:path*", "/hasil/:path*", "/jadwal/:path*", "/sesi/:path*", "/progres/:path*"],
};
