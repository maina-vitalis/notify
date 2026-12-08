import { Stack } from "expo-router";

export const unstable_settings = {
  anchor: "sign-in",
};

export default function Authlayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          flex: 1,
          backgroundColor: "#09090b",
        },
        animation: "fade",
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="otp" />
      <Stack.Screen name="success" />
      <Stack.Screen name="reset-password" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
