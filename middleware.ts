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

export function middleware(req: NextRequest) {
  const token = req.cookies.get("payload-token")?.value;
  const { pathname } = req.nextUrl;

  // Enforce account block/suspension on every request — no DB call needed,
  // accountStatus is embedded in the JWT via saveToJWT: true
  if (token) {
    const payload = decodeJwt(token);
    const status = payload?.accountStatus;
    if (status === 'blocked' || status === 'suspended') {
      const response = NextResponse.redirect(new URL('/sign-in', req.url));
      response.cookies.delete('payload-token');
      return response;
    }
  }

  // Protect dashboard routes
  const protectedPaths = ["/dashboard", "/likes"];
  const isProtected = protectedPaths.some((path) => pathname.startsWith(path));

  if (isProtected && !token) {
    const redirectUrl = new URL("/sign-in", req.url);
    redirectUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/likes/:path*"],
};
