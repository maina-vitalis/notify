import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

/**
 * Checks if the user role includes super-admin privileges.
 * Matches backend auth convention (e.g. "admin" or comma-delimited roles).
 */
function isSuperAdmin(role?: string | null): boolean {
  if (!role) return false;
  return role
    .split(",")
    .map((r) => r.trim())
    .includes("admin");
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isDashboardRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/invitations") ||
    pathname.startsWith("/institutions") ||
    pathname.startsWith("/users");

  const sessionToken =
    request.cookies.get("better-auth.session_token") ||
    request.cookies.get("__Secure-better-auth.session_token");

  // 1. Unauthenticated: No session token at all
  if (isDashboardRoute && !sessionToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Has a session token: Verify that this session actually belongs to a Super Admin
  if (isDashboardRoute && sessionToken) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/get-session`, {
        headers: {
          cookie: request.headers.get("cookie") || "",
        },
      });

      if (!response.ok) {
        return NextResponse.redirect(new URL("/login", request.url));
      }

      const data = await response.json();
      const user = data?.user;

      // If session is expired, invalid, or user not found
      if (!user) {
        return NextResponse.redirect(new URL("/login", request.url));
      }

      // Role check: If the user is logged in but NOT a super admin, deny access
      if (!isSuperAdmin(user.role)) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("error", "unauthorized");
        return NextResponse.redirect(loginUrl);
      }
    } catch {
      // In case the auth backend is temporarily unreachable, fail safely to login
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // 3. If user is already an authenticated Super Admin and visits /login, redirect to /dashboard
  if (pathname === "/login" && sessionToken) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/get-session`, {
        headers: {
          cookie: request.headers.get("cookie") || "",
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data?.user && isSuperAdmin(data.user.role)) {
          return NextResponse.redirect(new URL("/dashboard", request.url));
        }
      }
    } catch {
      // Allow login page to load if session verification fails
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/invitations/:path*",
    "/institutions/:path*",
    "/users/:path*",
    "/login",
  ],
};
