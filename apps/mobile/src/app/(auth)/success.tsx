import React from "react";
import { router, useLocalSearchParams } from "expo-router";
import { SuccessScreen } from "@/features/auth";

export default function SuccessRoute() {
  const { email } = useLocalSearchParams<{ email?: string }>();

  const handleProceedToLogin = () => {
    router.replace("/(auth)/sign-in");
  };

  return (
    <SuccessScreen email={email} onProceedToLogin={handleProceedToLogin} />
  );
}
