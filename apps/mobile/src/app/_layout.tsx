import { useEffect } from "react";
import { Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useColorScheme, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { PortalHost } from "@rn-primitives/portal";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { NAV_THEME } from "@/lib/theme";
import "../global.css";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";
import { Text } from "@/components/ui/text";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { isAuthenticated, hasHydrated } = useMobileAuthStore();

  console.log(hasHydrated, "hydration");
  console.log(isAuthenticated, "authentication");

  useEffect(() => {
    if (hasHydrated) {
      SplashScreen.hideAsync();
    }
  }, [hasHydrated]);

  // Do not mount the navigator until SecureStore hydration completes
  if (!hasHydrated) {
    return (
      <SafeAreaView>
        <View>
          <Text>Hello world</Text>
        </View>
      </SafeAreaView>
    );
  }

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

            <Stack.Protected guard={!isAuthenticated}>
              <Stack.Screen name="(auth)" />
            </Stack.Protected>
          </Stack>

          <PortalHost />
        </ThemeProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
