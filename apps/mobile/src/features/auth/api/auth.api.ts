import type { SignInFormData, SignInResponse } from "../types";

/**
 * Sign in request handler.
 * Ready for backend endpoint integration or institutional auth.
 */
export async function signIn(data: SignInFormData): Promise<SignInResponse> {
  // In production, this can call an HTTP client or fetch:
  // const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/sign-in`, { ... });
  
  await new Promise((resolve) => setTimeout(resolve, 800));

  // Demonstration validation of institutional credential failure if needed
  if (data.email.toLowerCase().includes("error")) {
    throw new Error("Unable to sign in. Please verify your credentials.");
  }

  return {
    user: {
      id: "usr_" + Math.random().toString(36).substring(2, 9),
      email: data.email.trim(),
      name: data.email.split("@")[0],
    },
    token: "session_" + Math.random().toString(36).substring(2, 12),
  };
}
