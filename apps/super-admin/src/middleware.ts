import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const API_BASE_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/v1`;

/**
 * Checks if the user is a platform super admin.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function isSuperAdmin(user?: any): boolean {
  if (!user) return false;
  return user.platformRole === "super_admin";
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isDashboardRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/invitations") ||
    pathname.startsWith("/institutions") ||
    pathname.startsWith("/users");

  const authToken = request.cookies.get("auth_token")?.value;
  const sessionToken =
    request.cookies.get("sid")?.value ||
    request.cookies.get("__Host-sid")?.value ||
    authToken;

  // 1. Unauthenticated: No token/cookie at all
  if (isDashboardRoute && !sessionToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Has credentials: Verify that this session belongs to a Super Admin
  if (isDashboardRoute && sessionToken) {
    try {
      const headers: Record<string, string> = {
        cookie: request.headers.get("cookie") || "",
      };
      if (authToken) {
        headers["authorization"] = `Bearer ${authToken}`;
      }

      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers,
      });

      if (!response.ok) {
        const redirectRes = NextResponse.redirect(
          new URL("/login", request.url),
        );
        redirectRes.cookies.delete("auth_token");
        return redirectRes;
      }

      const data = await response.json();
      const user = data?.user;

      if (!user) {
        return NextResponse.redirect(new URL("/login", request.url));
      }

      // Role check: Only platform super_admin is allowed into this portal
      if (!isSuperAdmin(user)) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("error", "unauthorized");
        const redirectRes = NextResponse.redirect(loginUrl);
        redirectRes.cookies.delete("auth_token");
        return redirectRes;
      }
    } catch {
      // In case the auth backend is temporarily unreachable, fail safely to login
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // 3. If user is already an authenticated Super Admin and visits /login, redirect to /dashboard
  if (pathname === "/login" && sessionToken) {
    try {
      const headers: Record<string, string> = {
        cookie: request.headers.get("cookie") || "",
      };
      if (authToken) {
        headers["authorization"] = `Bearer ${authToken}`;
      }

      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers,
      });

      if (response.ok) {
        const data = await response.json();
        if (data?.user && isSuperAdmin(data.user)) {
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
