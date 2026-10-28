import type { SignUpFormData, SignUpResponse } from "../types";

/**
 * Sign up request handler.
 * Ready for backend endpoint integration.
 */
export async function signUp(data: SignUpFormData): Promise<SignUpResponse> {
  // In production, this can call an HTTP client or fetch:
  // const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/sign-up`, { ... });

  await new Promise((resolve) => setTimeout(resolve, 800));

  // Demonstration error for already-registered emails
  if (data.email.toLowerCase().includes("taken") || data.email.toLowerCase().includes("exists")) {
    throw new Error("An account with this email already exists.");
  }

  return {
    user: {
      id: "usr_" + Math.random().toString(36).substring(2, 9),
      email: data.email.trim(),
      name: data.fullName.trim(),
    },
    token: "session_" + Math.random().toString(36).substring(2, 12),
  };
}
