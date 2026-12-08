import { useEffect, useState, useRef, useCallback } from "react";
import { Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useColorScheme, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PortalHost } from "@rn-primitives/portal";
import { QueryClientProvider } from "@tanstack/react-query";
import { KeyboardProvider } from "react-native-keyboard-controller";

import { queryClient } from "@/lib/query-client";
import { NAV_THEME } from "@/lib/theme";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";
import { StatusBar } from "expo-status-bar";

import "../global.css";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { isAuthenticated, hasHydrated } = useMobileAuthStore();

  const [rootViewLaidOut, setRootViewLaidOut] = useState(false);
  const splashHidden = useRef(false);

  const onLayoutRootView = useCallback(() => {
    setRootViewLaidOut(true);
  }, []);

  useEffect(() => {
    if (hasHydrated && rootViewLaidOut && !splashHidden.current) {
      splashHidden.current = true;
      SplashScreen.hideAsync();
    }
  }, [hasHydrated, rootViewLaidOut]);

  if (!hasHydrated) {
    return null;
  }

  const theme = NAV_THEME[colorScheme === "dark" ? "dark" : "light"];

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: `${theme.dark ? "#09090b" : "#f9f9fb"}`,
      }}
      onLayout={onLayoutRootView}
    >
      <KeyboardProvider>
        <QueryClientProvider client={queryClient}>
          <SafeAreaProvider>
            <ThemeProvider value={theme}>
              <StatusBar />
              <Stack screenOptions={{ headerShown: false }}>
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
                  <Stack.Screen
                    name="edit-profile"
                    options={{
                      headerShown: true,
                      title: "Edit name",
                      headerBackTitle: "Back",
                    }}
                  />
                  <Stack.Screen
                    name="change-password"
                    options={{
                      headerShown: true,
                      title: "Change password",
                      headerBackTitle: "Back",
                    }}
                  />

                  <Stack.Screen
                    name="edit-memo/[id]"
                    options={{
                      presentation: "card",
                      animation: "slide_from_bottom",
                    }}
                  />

                  <Stack.Screen
                    name="memo-stats/[id]"
                    options={{
                      headerShown: true,
                      title: "Read Receipts",
                      headerBackTitle: "Back",
                    }}
                  />
                </Stack.Protected>

                <Stack.Protected guard={!isAuthenticated}>
                  <Stack.Screen name="(auth)" />
                </Stack.Protected>
              </Stack>

              <PortalHost />
            </ThemeProvider>
          </SafeAreaProvider>
        </QueryClientProvider>
      </KeyboardProvider>
    </View>
  );
}
