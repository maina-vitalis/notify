import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const API_BASE_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/v1`;

// Session cookie set by the API on sign-in ("__Host-sid" when served over HTTPS)
const SESSION_COOKIES = ["sid", "__Host-sid"];

// Pages that make up the console
const CONSOLE_PREFIXES = ["/dashboard", "/invitations", "/institutions", "/users"];

type SessionResponse = {
  user?: { id: string; platformRole?: string } | null;
};

/**
 * Resolves the caller's session against the API using their cookies.
 * Returns null when the session is missing, expired or unreachable.
 */
async function getSession(
  request: NextRequest,
): Promise<SessionResponse | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: { cookie: request.headers.get("cookie") || "" },
      cache: "no-store",
    });

    if (!response.ok) return null;
    return (await response.json()) as SessionResponse;
  } catch {
    return null;
  }
}

/** Only platform super admins may use this console. */
function isSuperAdmin(session: SessionResponse | null) {
  return session?.user?.platformRole === "super_admin";
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = SESSION_COOKIES.some((name) =>
    request.cookies.has(name),
  );

  // 1. Console pages: require a signed-in super admin
  if (CONSOLE_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    if (!hasSessionCookie) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const session = await getSession(request);

    if (!isSuperAdmin(session)) {
      const loginUrl = new URL("/login", request.url);
      if (session?.user) loginUrl.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  // 2. Login: send an already signed-in super admin straight to the dashboard
  if (pathname === "/login" && hasSessionCookie) {
    const session = await getSession(request);
    if (isSuperAdmin(session)) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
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
