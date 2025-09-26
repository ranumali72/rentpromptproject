import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const token = req.cookies.get("payload-token")?.value; // assuming you store JWT/session in cookies
  const { pathname } = req.nextUrl;

  // Protect dashboard routes (and any other you want)
  const protectedPaths = ["/dashboard", "/likes"];

  const isProtected = protectedPaths.some((path) =>
    pathname.startsWith(path)
  );

  if (isProtected && !token) {
    const redirectUrl = new URL("/sign-in", req.url);
    redirectUrl.searchParams.set("from", pathname); // add redirect param
    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/likes/:path*"], // define which routes to protect
};
