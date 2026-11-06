import { authClient } from "@/lib/auth-client";
import type { SuperAdminLoginCredentials } from "../types/auth.types";

export class AuthError extends Error {
  code?: string;
  status?: number;

  constructor(message: string, code?: string, status?: number) {
    super(message);
    this.name = "AuthError";
    this.code = code;
    this.status = status;
  }
}

/**
 * Checks if the user role includes super-admin privileges.
 * Matches backend auth role convention where roles may be comma-delimited.
 */
export function isSuperAdmin(role?: string | null): boolean {
  if (!role) return false;
  return role
    .split(",")
    .map((r) => r.trim())
    .includes("admin");
}

/**
 * Formats Better Auth error codes and messages into clean, user-friendly copy.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function formatAuthErrorMessage(error: any): string {
  if (!error) return "An unexpected error occurred. Please try again.";

  const message = error.message?.toLowerCase?.() || "";
  const code = error.code?.toUpperCase?.() || "";

  if (
    code === "INVALID_EMAIL_OR_PASSWORD" ||
    code === "INVALID_PASSWORD" ||
    code === "USER_NOT_FOUND" ||
    message.includes("invalid email or password") ||
    message.includes("invalid credentials") ||
    message.includes("user not found")
  ) {
    return "Invalid email or password. Please verify and try again.";
  }

  if (
    code === "EMAIL_NOT_VERIFIED" ||
    message.includes("email not verified") ||
    message.includes("verify your email")
  ) {
    return "Please verify your email address before signing in.";
  }

  if (
    code === "TOO_MANY_REQUESTS" ||
    error.status === 429 ||
    message.includes("too many requests") ||
    message.includes("rate limit")
  ) {
    return "Too many failed attempts. Please wait a few minutes before trying again.";
  }

  if (
    code === "NETWORK_ERROR" ||
    code === "ECONNREFUSED" ||
    code === "ETIMEDOUT" ||
    message.includes("network request failed") ||
    message.includes("failed to fetch") ||
    message.includes("timeout") ||
    message.includes("network")
  ) {
    return "Unable to connect to the authentication server. Please ensure the backend is running.";
  }

  if (
    code === "ACCOUNT_DISABLED" ||
    message.includes("disabled") ||
    message.includes("banned") ||
    message.includes("blocked")
  ) {
    return "Your account has been deactivated. Please contact an administrator.";
  }

  return error.message || "Authentication failed. Please try again.";
}

/**
 * Signs in a Super Administrator using Better Auth, enforcing the 'admin' platform role.
 */
export async function signInSuperAdmin(
  credentials: SuperAdminLoginCredentials,
) {
  const result = await authClient.signIn.email({
    email: credentials.email.trim(),
    password: credentials.password,
    rememberMe: credentials.rememberMe,
  });

  if (result.error) {
    const formattedMessage = formatAuthErrorMessage(result.error);
    throw new AuthError(
      formattedMessage,
      result.error.code,
      result.error.status,
    );
  }

  const user = result.data?.user as
    { id: string; email: string; name?: string; role?: string } | undefined;

  if (!user) {
    throw new AuthError("Sign in failed. No user profile returned.");
  }

  // Guard: Verify super admin privileges
  if (!isSuperAdmin(user.role)) {
    // Immediately terminate the session to avoid partial authorization
    try {
      await authClient.signOut();
    } catch {
      // Ignore signOut errors during role rejection
    }

    throw new AuthError(
      "Access denied. Super Administrator privileges are required to access this portal.",
      "FORBIDDEN",
      403,
    );
  }

  return result.data;
}
