import { mobileApiClient } from "@/lib/api-client";
import type { SignUpPayload, SignUpResponse } from "../types";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";

/**
 * Sign up request handler using Axios & Zustand.
 * Automatically provisions newly registered users with the 'trainee' role.
 */
export async function signUp(data: SignUpPayload): Promise<SignUpResponse> {
  try {
    const res = await mobileApiClient.post<{
      user: {
        id: string;
        email: string;
        name: string;
        platformRole: "user" | "super_admin";
      };
    }>("/auth/sign-up", {
      name: data.fullName.trim(),
      email: data.email.trim(),
      password: data.password,
      departmentId: data.departmentId,
    });

    const { user } = res.data;

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Failed to create account. Please check your details and try again.";
    throw new Error(message);
  }
}
