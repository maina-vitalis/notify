import { mobileApiClient } from "@/lib/api-client";
import type { SignInFormData, SignInResponse } from "../types";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";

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
 * Sign in request handler using Axios & Zustand.
 */
export async function signIn(data: SignInFormData): Promise<SignInResponse> {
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
        departments: { id: string; name: string; code: string }[];
      } | null;

      institution: {
        id: string;
        name: string;
        code: string;
      } | null;

      accessToken: string;
      refreshToken: string;
    }>("/auth/login", {
      email: data.email.trim(),
      password: data.password,
    });

    const { user, member, institution, accessToken, refreshToken } = res.data;

    await useMobileAuthStore.getState().setAuth({
      user,
      member,
      institution,
      accessToken,
      refreshToken,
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
      "Invalid email or password. Please try again.";

    throw new AuthError(
      message,
      error.response?.status?.toString(),
      error.response?.status,
      data.email.trim(),
    );
  }
}
