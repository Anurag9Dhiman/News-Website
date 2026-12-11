import { NextRequest, NextResponse } from "next/server";

/**
 * Admin gate. (Next 16 renamed this convention from `middleware` to `proxy`.)
 *
 * Two ways in, because the dashboard has two audiences: a person who types a
 * password, and a reviewer who should be able to open one link and see real
 * numbers. `?key=` authenticates and sets an httpOnly cookie, so the secret
 * leaves the URL bar after the first request.
 */
export function proxy(req: NextRequest) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return NextResponse.next();

  const cookie = req.cookies.get("wire_admin")?.value;
  if (cookie && timingSafeEqual(cookie, expected)) return NextResponse.next();

  const key = req.nextUrl.searchParams.get("key");
  if (key && timingSafeEqual(key, expected)) {
    const clean = req.nextUrl.clone();
    clean.searchParams.delete("key");
    const res = NextResponse.redirect(clean);
    res.cookies.set("wire_admin", expected, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    return res;
  }

  const basic = req.headers.get("authorization");
  if (basic?.startsWith("Basic ")) {
    try {
      const [, pass] = atob(basic.slice(6)).split(":");
      if (timingSafeEqual(pass ?? "", expected)) return NextResponse.next();
    } catch { /* malformed header */ }
  }

  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Wire admin", charset="UTF-8"' },
  });
}

/** Constant-time compare so the gate does not leak the secret by timing. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const config = { matcher: ["/admin/:path*"] };
