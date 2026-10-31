import { authClient } from "@/lib/auth-client";
import type { SignUpFormData, SignUpResponse } from "../types";

/**
 * Sign up request handler.
 * Ready for backend endpoint integration.
 */
export async function signUp(data: SignUpFormData): Promise<SignUpResponse> {
  // In production, this can call an HTTP client or fetch:
  const result = await authClient.signUp.email({
    email: data.email,
    password: data.password,
    name: data.fullName,
  });

  return {
    user: {
      id: "usr_" + Math.random().toString(36).substring(2, 9),
      email: data.email.trim(),
      name: data.fullName.trim(),
    },
    token: result.data?.token || "",
  };
}
