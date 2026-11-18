import { OtpScreen } from "@/features/auth";
import { Redirect, router, useLocalSearchParams } from "expo-router";

export default function OtpRoute() {
  const { email, returnTo } = useLocalSearchParams<{
    email?: string;
    returnTo?: string;
  }>();

  if (!email) return <Redirect href="/(auth)/sign-in" />;

  return (
    <OtpScreen
      email={email}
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
