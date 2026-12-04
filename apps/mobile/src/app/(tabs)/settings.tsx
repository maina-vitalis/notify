import { deactivateCurrentDevicePushToken } from "@/features/notifications/api/notification.api";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";
import { SettingsScreen } from "@/features/settings";
import { useQueryClient } from "@tanstack/react-query";

export default function SettingsTab() {
  const queryClient = useQueryClient();
  const handleSignOut = async () => {
    // deactivate this device's push token while still authenticated
    try {
      await deactivateCurrentDevicePushToken();
    } catch {
      // best effort; sign-out proceeds regardless
    }
    queryClient.clear();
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
