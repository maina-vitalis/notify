import { mobileApiClient } from "@/lib/api-client";
import { toApiError } from "@/lib/api-error";
import type { SignInFormData, SignInResponse } from "../types";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";

/** Signs in with email and password, then stores the session in the auth store. */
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
  } catch (error) {
    throw toApiError(error, "Invalid email or password. Please try again.");
  }
}
