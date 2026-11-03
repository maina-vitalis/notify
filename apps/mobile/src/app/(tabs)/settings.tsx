import { SettingsScreen } from "@/features/settings";
import { authClient } from "@/lib/auth-client";
import { router } from "expo-router";

export default function SettingsTab() {
  const handleSignOut = async () => {
    try {
      await authClient.signOut();
    } catch (e) {
      console.error("Sign out error:", e);
    } finally {
      router.replace("/(auth)/sign-in");
    }
  };

  return (
    <SettingsScreen
      onSignOut={handleSignOut}
      onEditProfile={() => {
        // Ready for profile editing route or modal
      }}
      onViewIdCard={() => {
        // Ready for digital ID card preview modal
      }}
      onSwitchWorkspace={() => {
        router.push("/(tabs)/workspaces");
      }}
      onManageSignature={() => {
        // Ready for digital certificate management
      }}
    />
  );
}
