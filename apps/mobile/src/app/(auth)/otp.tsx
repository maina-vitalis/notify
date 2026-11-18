import { useEffect } from "react";
import { OtpScreen } from "@/features/auth";
import { router, useLocalSearchParams } from "expo-router";

export default function OtpRoute() {
  const { email, returnTo } = useLocalSearchParams<{
    email?: string;
    returnTo?: string;
  }>();

  useEffect(() => {
    if (!email) {
      router.replace("/(auth)/sign-in");
    }
  }, [email]);

  if (!email) return null;

  return (
    <OtpScreen
      email={email.toLowerCase()}
      onSuccess={() => {
        if (returnTo) {
          router.replace(returnTo as any);
        } else {
          router.replace({
            pathname: "/(auth)/success",
            params: { email },
          });
        }
      }}

      onBack={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace("/(auth)/sign-in");
        }
      }}
      onNavigateToSignIn={() => {
        router.replace("/(auth)/sign-in");
      }}
    />
  );
}
