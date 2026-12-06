import { useEffect } from "react";
import { Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ResetPasswordScreen } from "@/features/auth";

export default function ResetPasswordRoute() {
  const { email } = useLocalSearchParams<{ email?: string }>();

  // opened without an email (e.g. a stale deep link): start over
  useEffect(() => {
    if (!email) router.replace("/(auth)/forgot-password");
  }, [email]);

  if (!email) return null;

  return (
    <ResetPasswordScreen
      email={email}
      onPasswordReset={() => {
        Alert.alert("Password updated", "Sign in with your new password.");
        router.replace("/(auth)/sign-in");
      }}
      onBack={() => {
        if (router.canGoBack()) router.back();
        else router.replace("/(auth)/forgot-password");
      }}
    />
  );
}
