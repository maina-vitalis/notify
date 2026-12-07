import { resetPushPreference } from "./push-preference";
import { queryClient } from "./query-client";
import { useMobileAuthStore } from "./zustand-store/auth-store";

/**
 * Forgets the signed-in user on this device: every cached query and the
 * stored tokens. Makes no network calls, so it's safe after a dead session.
 */
export async function clearLocalSession(): Promise<void> {
  queryClient.clear();
  await useMobileAuthStore.getState().logout();
  resetPushPreference();
}
