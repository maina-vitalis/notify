import { mobileApiClient } from "@/lib/api-client";
import { useMobileAuthStore } from "@/lib/stores/auth-store";
import type { SignUpFormData, SignUpResponse } from "../types";

/**
 * Sign up request handler using Axios & Zustand.
 * Automatically provisions newly registered users with the 'trainee' role.
 */
export async function signUp(
  data: SignUpFormData & { institutionCode?: string },
): Promise<SignUpResponse> {
  try {
    const res = await mobileApiClient.post<{
      user: {
        id: string;
        email: string;
        name: string;
        platformRole: 'user' | 'super_admin';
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
    }>('/auth/register', {
      name: data.fullName.trim(),
      email: data.email.trim(),
      password: data.password,
      institutionCode: data.institutionCode || 'SCH-101',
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
