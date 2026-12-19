import { apiClient } from "@/lib/api-client";
import { ApiError, toApiError } from "@/lib/api-error";
import type { SuperAdminUser } from "@/lib/stores/auth-store";
import type { SuperAdminLoginCredentials } from "../types/auth.types";

export function isSuperAdmin(role?: string | null): boolean {
  return role === "super_admin";
}

/** Ends this browser's session on the API and clears the session cookie. */
export async function signOutSuperAdmin() {
  try {
    await apiClient.post("/auth/sign-out");
  } catch (error) {
    throw toApiError(error, "Could not sign out. Please try again.");
  }
}

/**
 * Signs in with email and password. The API sets the HTTP-only session
 * cookie; only platform super admins may keep it.
 */
export async function signInSuperAdmin(
  credentials: SuperAdminLoginCredentials,
): Promise<{ user: SuperAdminUser }> {
  let user: SuperAdminUser;

  try {
    const response = await apiClient.post<{ user: SuperAdminUser }>(
      "/auth/sign-in",
      {
        email: credentials.email.trim(),
        password: credentials.password,
      },
    );
    user = response.data.user;
  } catch (error) {
    throw toApiError(
      error,
      "Unable to authenticate. Please check your credentials.",
    );
  }

  if (!isSuperAdmin(user.platformRole)) {
    // the API already started a session for this account: end it, or the
    // leftover cookie makes proxy.ts and the local store disagree
    await signOutSuperAdmin().catch(() => {});
    throw new ApiError(
      "Access denied. Only Super Administrators can log into this portal.",
      403,
    );
  }

  return { user };
}
