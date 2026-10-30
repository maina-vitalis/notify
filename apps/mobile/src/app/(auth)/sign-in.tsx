import { SignInScreen } from "@/features/auth";
import { router } from "expo-router";

export default function SignInRoute() {
  return (
    <SignInScreen
      onSuccess={(data) => {
        // Handle successful sign in navigation
        console.log("Logged in:", data.email);
        router.replace("/(tabs)/");
      }}
      onForgotPassword={() => {
        console.log("Navigate to forgot password");
      }}
      onSSO={() => {
        console.log("Trigger Single Sign-On flow");
      }}
    />
  );
}
