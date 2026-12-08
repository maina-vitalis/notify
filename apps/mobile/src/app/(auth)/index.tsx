import { WelcomeScreen } from "@/features/onboarding";
import { hasSeenOnboarding } from "@/lib/onboarding";
import { Redirect } from "expo-router";

export default function AuthIndex() {
  if (!hasSeenOnboarding()) return <Redirect href="/(auth)/onboarding" />;
  return <WelcomeScreen />;
}
