import { mobileApiClient } from "@/lib/api-client";
import type { SignUpFormData, SignUpResponse } from "../types";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";

/**
 * Sign up request handler using Axios & Zustand.
 * Automatically provisions newly registered users with the 'trainee' role.
 */
export async function signUp(data: SignUpFormData): Promise<SignUpResponse> {
  try {
    const res = await mobileApiClient.post<{
      user: {
        id: string;
        email: string;
        name: string;
        platformRole: "user" | "super_admin";
      };
      member: {
        id: string;
        role: string;
      };
      institution: {
        id: string;
        name: string;
        code: string;
      };
      accessToken: string;
    }>("/auth/register", {
      name: data.fullName.trim(),
      email: data.email.trim(),
      password: data.password,
    });

    const { user, member, institution, accessToken } = res.data;

    useMobileAuthStore.getState().setAuth({
      user,
      member,
      institution,
      accessToken,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      token: accessToken,
    };
  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Failed to create account. Please check your details and try again.";
    throw new Error(message);
  }
}
