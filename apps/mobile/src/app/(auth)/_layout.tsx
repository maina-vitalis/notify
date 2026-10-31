import { Stack } from "expo-router";

// export const unstableSettings = {
//   initialRouteName: "sign-in",
// };

export default function Authlayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          flex: 1,
        },
      }}
    >
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="otp" />
    </Stack>
  );
}
