import { authClient } from "@/lib/auth-client";
import type { SignInFormData, SignInResponse } from "../types";

/**
 * Sign in request handler.
 * Ready for backend endpoint integration or institutional auth.
 */
export async function signIn(data: SignInFormData): Promise<SignInResponse> {
  // In production, this can call an HTTP client or fetch:
  // const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/sign-in`, { ... });
  const result = await authClient.signIn.email(data);

  console.log(result);

  return {
    user: {
      id: "usr_" + Math.random().toString(36).substring(2, 9),
      email: data.email.trim(),
      name: data.email.split("@")[0],
    },
    token: result.data?.token || "test token",
  };
}
