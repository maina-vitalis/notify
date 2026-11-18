import { SignInScreen } from "@/features/auth";
import { router } from "expo-router";

export default function SignInRoute() {
  return (
    <SignInScreen
      onSuccess={() => {
        //replace this with memo success screen
        router.replace("/(tabs)/memo");
      }}

      onForgotPassword={() => {
        console.log("Navigate to forgot password");
      }}

      onRequireOtp={(email) => {
        // HTTP 403 / Email not verified -> redirect to OTP verification screen
        router.push({
          pathname: "/(auth)/otp",
          params: { email },
        });
      }}
    />
  );
}
