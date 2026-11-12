import { apiClient } from "@/lib/api/client";
import { useAuthStore } from "@/lib/stores/auth.store";
import type { SuperAdminLoginCredentials } from "../types/auth.types";

export class AuthError extends Error {
  code?: string;
  status?: number;

  constructor(message: string, code?: string, status?: number) {
    super(message);
    this.name = "AuthError";
    this.code = code;
    this.status = status;
  }
}

export function isSuperAdmin(role?: string | null): boolean {
  return role === "super_admin";
}

/**
 * Signs in a Super Administrator using Axios, enforcing the 'super_admin' platform role.
 */
export async function signInSuperAdmin(
  credentials: SuperAdminLoginCredentials,
) {
  try {
    const response = await apiClient.post<{
      user: {
        id: string;
        name: string;
        email: string;
        platformRole: "super_admin" | "user";
      };
      accessToken: string;
    }>("/auth/login", {
      email: credentials.email.trim(),
      password: credentials.password,
    });

    const { user, accessToken } = response.data;

    if (user.platformRole !== "super_admin") {
      throw new AuthError(
        "Access denied. Only Super Administrators can log into this portal.",
      );
    }

    useAuthStore.getState().setAuth(user, accessToken);
    return response.data;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    if (error instanceof AuthError) {
      throw error;
    }
    const message =
      error.response?.data?.message ||
      error.message ||
      "Unable to authenticate. Please check your credentials.";
    throw new AuthError(
      message,
      error.response?.status?.toString(),
      error.response?.status,
    );
  }
}

export async function signOutSuperAdmin() {
  useAuthStore.getState().logout();
}
