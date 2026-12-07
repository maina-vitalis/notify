import { router } from "expo-router";
import { SettingsScreen } from "@/features/settings";
import { useSignOut } from "@/features/auth/hooks";

export default function SettingsTab() {
  const { mutate: signOut } = useSignOut();

  return (
    <SettingsScreen
      onSignOut={() => signOut()}
      onEditProfile={() => router.push("/edit-profile")}
      onChangePassword={() => {
        return router.push("/change-password");
      }}
    />
  );
}
