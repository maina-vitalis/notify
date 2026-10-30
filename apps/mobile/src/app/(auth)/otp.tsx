import { OtpScreen } from "@/features/auth";
import { router, useLocalSearchParams } from "expo-router";

export default function OtpRoute() {
  const { email, returnTo } = useLocalSearchParams<{
    email?: string;
    returnTo?: string;
  }>();

  return (
    <OtpScreen
      email={email}
      onSuccess={(data) => {
        console.log("OTP verified successfully:", data);
        if (returnTo) {
          router.replace(returnTo as any);
        } else {
          router.replace("/");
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
