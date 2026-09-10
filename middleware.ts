import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function decodeJwt(token: string): Record<string, any> | null {
  try {
    const base64 = token.split('.')[1]?.replace(/-/g, '+').replace(/_/g, '/');
    if (!base64) return null;
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

// Account-scoped routes: anything reachable from the profile dropdown that
// renders per-user data. Unauthenticated visitors are sent to /sign-in with
// a `from` param so they land back where they intended after login.
const protectedPaths = [
  "/dashboard",
  "/likes",
  "/profile",
  "/purchases",
  "/payout",
  "/notifications",
];

export function middleware(req: NextRequest) {
  const token = req.cookies.get("payload-token")?.value;
  const { pathname } = req.nextUrl;

  const payload = token ? decodeJwt(token) : null;

  // Enforce account block/suspension on every request — no DB call needed,
  // accountStatus is embedded in the JWT via saveToJWT: true
  const status = payload?.accountStatus;
  if (status === 'blocked' || status === 'suspended') {
    const response = NextResponse.redirect(new URL('/sign-in', req.url));
    response.cookies.delete('payload-token');
    return response;
  }

  // An expired (or undecodable) token is the same as no token: the backend
  // would reject it anyway, so treat the visitor as logged out here instead
  // of letting them load a protected page that then 401s client-side.
  const isExpired =
    !!token && (!payload || (payload.exp && payload.exp * 1000 < Date.now()));
  const isAuthenticated = !!token && !isExpired;

  const isProtected = protectedPaths.some((path) => pathname.startsWith(path));

  if (isProtected && !isAuthenticated) {
    const redirectUrl = new URL("/sign-in", req.url);
    // pathname alone drops the query string — a deep link like
    // /dashboard/analytics?tab=health (the health-alert email's link) would
    // land back on the bare analytics page after login, not the Health tab
    // the admin actually clicked through to.
    redirectUrl.searchParams.set("from", pathname + req.nextUrl.search);
    const response = NextResponse.redirect(redirectUrl);
    // Drop the dead cookie so SSR renders the logged-out shell immediately
    if (token) response.cookies.delete("payload-token");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/likes/:path*",
    "/profile/:path*",
    "/purchases/:path*",
    "/payout/:path*",
    "/notifications/:path*",
  ],
};
