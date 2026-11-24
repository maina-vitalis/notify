import { SettingsScreen } from "@/features/settings";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";

export default function SettingsTab() {
  const handleSignOut = () => {
    useMobileAuthStore.getState().logout();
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
