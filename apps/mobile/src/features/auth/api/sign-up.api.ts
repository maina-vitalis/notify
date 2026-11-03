import { authClient } from "@/lib/auth-client";
import type { SignUpFormData, SignUpResponse } from "../types";

/**
 * Maps raw Better-Auth sign-up error codes or messages to clean, user-friendly messages.
 */
export function formatSignUpErrorMessage(error: any): string {
  if (!error)
    return "An unexpected error occurred during registration. Please try again.";

  const message = error.message?.toLowerCase?.() || "";
  const code = error.code?.toUpperCase?.() || "";

  // 1. User already exists
  if (
    code === "USER_ALREADY_EXISTS" ||
    message.includes("already exists") ||
    message.includes("user already") ||
    message.includes("duplicate")
  ) {
    return "An account with this email address already exists. Please sign in instead.";
  }

  // 2. Password validation from backend
  if (
    code === "PASSWORD_TOO_SHORT" ||
    message.includes("password is too short")
  ) {
    return "Password is too short. Please choose a stronger password.";
  }

  // 3. Network / Connection errors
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

  // 4. Rate limit
  if (
    code === "TOO_MANY_REQUESTS" ||
    error.status === 429 ||
    message.includes("too many requests") ||
    message.includes("rate limit")
  ) {
    return "Too many requests. Please wait a few moments before trying again.";
  }

  return (
    error.message ||
    "Failed to create account. Please check your details and try again."
  );
}

/**
 * Sign up request handler using Better-Auth.
 */
export async function signUp(data: SignUpFormData): Promise<SignUpResponse> {
  const result = await authClient.signUp.email({
    email: data.email.trim(),
    password: data.password,
    name: data.fullName.trim(),
  });

  if (result.error) {
    const formatted = formatSignUpErrorMessage(result.error);
    throw new Error(formatted);
  }

  const user = result.data?.user;

  return {
    user: {
      id: user?.id || "",
      email: user?.email || data.email.trim(),
      name: user?.name || data.fullName.trim(),
    },
    token: (result.data as any)?.token || "",
  };
}
