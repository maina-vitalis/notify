import { router } from "expo-router";
import { SettingsScreen } from "@/features/settings";
import { useSignOut, useSignOutEverywhere } from "@/features/auth/hooks";
import { Alert } from "react-native";

export default function SettingsTab() {
  const { mutate: signOut } = useSignOut();
  const { mutate: signOutEverywhere, isPending: signingOutEverywhere } =
    useSignOutEverywhere();

  return (
    <SettingsScreen
      onSignOut={() => signOut()}
      onEditProfile={() => router.push("/edit-profile")}
      onChangePassword={() => {
        return router.push("/change-password");
      }}
      onSignOutEverywhere={() =>
        signOutEverywhere(undefined, {
          onError: (e) =>
            Alert.alert("Couldn't sign out other devices", e.message),
        })
      }

      isSigningOutEverywhere={signingOutEverywhere}
    />
  );
}
