import { SignUpScreen } from "@/features/auth";
import { router } from "expo-router";

export default function SignUpRoute() {
  return (
    <SignUpScreen
      onSuccess={(data) => {
        // Handle successful sign up navigation
        console.log("Signed up:", data.email);
        router.replace("/");
      }}
      onSignIn={() => {
        router.push("/sign-in");
      }}
    />
  );
}
