import { authClient } from "@/lib/auth-client";
import type { SignInFormData, SignInResponse } from "../types";

export class AuthError extends Error {
  email?: string;
  code?: string;
  status?: number;

  constructor(message: string, code?: string, status?: number, email?: string) {
    super(message);
    this.name = "AuthError";
    this.code = code;
    this.status = status;
    this.email = email;
  }
}

/**
 * Maps raw Better-Auth error codes or messages to clean, user-friendly messages.
 */
export function formatSignInErrorMessage(error: any): string {
  if (!error) return "An unexpected error occurred. Please try again.";

  const message = error.message?.toLowerCase?.() || "";
  const code = error.code?.toUpperCase?.() || "";

  // 1. Invalid credentials / wrong password / user not found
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

  // 2. Email verification required before login
  if (
    code === "EMAIL_NOT_VERIFIED" ||
    message.includes("email not verified") ||
    message.includes("verify your email")
  ) {
    return "Please verify your email address before signing in.";
  }

  // 3. Rate limiting / Too many attempts
  if (
    code === "TOO_MANY_REQUESTS" ||
    error.status === 429 ||
    message.includes("too many requests") ||
    message.includes("rate limit")
  ) {
    return "Too many failed attempts. Please wait a few minutes before trying again.";
  }

  // 4. Network / Connection errors (Backend unreachable or offline)
  if (
    code === "NETWORK_ERROR" ||
    code === "ECONNREFUSED" ||
    code === "ETIMEDOUT" ||
    message.includes("network request failed") ||
    message.includes("failed to fetch") ||
    message.includes("timeout") ||
    message.includes("network")
  ) {
    return "Unable to connect to the authentication server. Please check your internet connection.";
  }

  // 5. Account blocked / suspended
  if (
    code === "ACCOUNT_DISABLED" ||
    message.includes("disabled") ||
    message.includes("blocked")
  ) {
    return "Your account has been deactivated. Please contact your administrator.";
  }

  // Return the error message provided by backend or standard fallback
  return error.message || "Unable to sign in. Please try again.";
}

/**
 * Sign in request handler using Better-Auth.
 */
export async function signIn(data: SignInFormData): Promise<SignInResponse> {
  const result = await authClient.signIn.email({
    email: data.email.trim(),
    password: data.password,
  });

  if (result.error) {
    const formattedMsg = formatSignInErrorMessage(result.error);
    throw new AuthError(
      formattedMsg,
      result.error.code,
      result.error.status,
      data.email.trim(),
    );
  }

  if (!result.data?.user) {
    throw new AuthError("Sign in failed. No user profile returned.");
  }

  return {
    user: {
      id: result.data.user.id,
      email: result.data.user.email,
      name: result.data.user.name || undefined,
    },
    token: (result.data as any).token || "",
  };
}
