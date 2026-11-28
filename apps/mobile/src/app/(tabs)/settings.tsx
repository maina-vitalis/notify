import { deactivateCurrentDevicePushToken } from "@/features/notifications/api/notification.api";
import { useMemoReadStore } from "@/lib/zustand-store/memo-read-store";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";
import { SettingsScreen } from "@/features/settings";

export default function SettingsTab() {
  const handleSignOut = async () => {
    // deactivate this device's push token while still authenticated
    try {
      await deactivateCurrentDevicePushToken();
    } catch {
      // best effort; sign-out proceeds regardless
    }

    // drop device-local read tracking with the account
    useMemoReadStore.getState().clearReadMemos();

    await useMobileAuthStore.getState().logout();
  };

  return (
    <SettingsScreen
      onSignOut={handleSignOut}
      onChangePassword={() => {
        // Will wire to password change API/modal
      }}
    />
  );
}
