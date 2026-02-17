import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const sessionCookie = request.cookies.get("better-auth.session");
  const isAuthRoute =
    request.nextUrl.pathname.startsWith("/login") ||
    request.nextUrl.pathname.startsWith("/create-password");
  const isProtectedRoute =
    request.nextUrl.pathname.startsWith("/dashboard") ||
    request.nextUrl.pathname.startsWith("/editor");

  // If accessing protected route without session, redirect to login
  if (isProtectedRoute && !sessionCookie) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // If accessing auth routes with session, redirect to dashboard
  // (except /create-password which requires a session)
  if (
    request.nextUrl.pathname.startsWith("/login") &&
    sessionCookie
  ) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // /create-password requires a session (user must be logged in via OAuth)
  if (
    request.nextUrl.pathname.startsWith("/create-password") &&
    !sessionCookie
  ) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Redirect /register to /login (no open registration)
  if (request.nextUrl.pathname.startsWith("/register")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
