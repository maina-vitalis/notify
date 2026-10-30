import { SignUpScreen } from "@/features/auth";
import { router } from "expo-router";

export default function SignUpRoute() {
  return (
    <SignUpScreen
      onSuccess={(data) => {
        // Direct newly registered user to verify their 6-digit email OTP
        console.log("Signed up:", data.email);
        router.push({
          pathname: "/(auth)/otp",
          params: { email: data.email },
        });
      }}
      onSignIn={() => {
        router.push("/(auth)/sign-in");
      }}
    />
  );
}
