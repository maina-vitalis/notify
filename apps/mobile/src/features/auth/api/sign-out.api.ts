import { mobileApiClient } from "@/lib/api-client";
import { toApiError } from "@/lib/api-error";
import { clearLocalSession } from "@/lib/session";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";
import { deactivateCurrentDevicePushToken } from "@/features/notifications/api/notification.api";

/**
 * Signs out this device: stops its pushes, revokes its refresh token on the
 * server, then clears local state. Server steps are best effort, so the user
 * is always signed out locally even when offline.
 */
export async function signOut(): Promise<void> {
  const { refreshToken } = useMobileAuthStore.getState();

  // both need the current session, so they run before it's cleared
  await deactivateCurrentDevicePushToken();
  if (refreshToken) {
    await mobileApiClient
      .post("/auth/token/revoke", { refreshToken })
      .catch(() => undefined);
  }

  await clearLocalSession();
}

/** Ends every session and token for this user on every device, then signs out here. */
export async function signOutEverywhere(): Promise<void> {
  try {
    await mobileApiClient.post("/auth/sign-out-everywhere");
  } catch (error) {
    throw toApiError(
      error,
      "Couldn't sign out other devices. Please try again.",
    );
  }

  await deactivateCurrentDevicePushToken();
  await clearLocalSession();
}
