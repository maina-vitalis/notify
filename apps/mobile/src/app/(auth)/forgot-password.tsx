import { ForgotPasswordScreen } from "@/features/auth";
import { router } from "expo-router";

export default function ForgetPasswordRoute() {
  return (
    <ForgotPasswordScreen
      onCodeSent={(email) => {
        router.push({ pathname: "/(auth)/reset-password", params: { email } });
      }}
      onBack={() => {
        if (router.canGoBack()) router.back();
        else router.replace("/(auth)/sign-in");
      }}
    />
  );
}
