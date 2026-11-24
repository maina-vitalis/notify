import { useEffect } from "react";
import { Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useColorScheme } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PortalHost } from "@rn-primitives/portal";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { NAV_THEME } from "@/lib/theme";
import "../global.css";
import { usePushNotification } from "@/features/notifications/hooks/usePushNotication";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isAuthenticated = useMobileAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider
        style={{
          flex: 1,
          backgroundColor: "#09090b",
        }}
      >
        <ThemeProvider
          value={NAV_THEME[colorScheme === "dark" ? "dark" : "light"]}
        >
          <Stack
            screenOptions={{
              headerShown: false,
            }}
          >
            <Stack.Protected guard={isAuthenticated}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen
                name="create-memo"
                options={{
                  presentation: "card",
                  animation: "slide_from_bottom",
                }}
              />

              <Stack.Screen
                name="memo/[id]"
                options={{
                  headerShown: true,
                  title: "Memo Details",
                  headerBackTitle: "Back",
                }}
              />
            </Stack.Protected>

            <Stack.Screen name="(auth)" />
          </Stack>

          <PortalHost />
        </ThemeProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
