import { SignInScreen } from "@/features/auth";

export default function HomeScreen() {
  return (
    <SignInScreen
      onSuccess={(data) => {
        console.log("Signed in successfully with:", data.email);
      }}
      onForgotPassword={() => {
        console.log("Forgot password tapped");
      }}
      onSSO={() => {
        console.log("SSO login tapped");
      }}
    />
  );
}
