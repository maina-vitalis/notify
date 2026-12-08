import { Tabs } from "expo-router";
import { Platform } from "react-native";
import { CreditCard, Settings, Bookmark } from "@/components/icons";
import { usePushNotification } from "@/features/notifications/hooks/usePushNotication";
import { useColorScheme } from "nativewind";

export default function TabsLayout() {
  usePushNotification();
  const { colorScheme } = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: Platform.select({
            ios: "#09090b",
            android: "#09090b",
            default: "#09090b",
          }),
          backgroundColor: Platform.select({
            ios: `${colorScheme === "dark" ? "#09090b" : "#fff"}`,
            android: `${colorScheme === "dark" ? "#09090b" : "#fff"}`,
            default: `${colorScheme === "dark" ? "#09090b" : "#fff"}`,
          }),
          height: Platform.select({ ios: 88, android: 68, default: 68 }),
          paddingBottom: Platform.select({ ios: 28, android: 10, default: 10 }),
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: `${colorScheme === "dark" ? "#f4f4f4" : "#000"}`,
        tabBarInactiveTintColor: "hsl(252 2% 47%)",
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 2,
        },
        animation: "fade",
      }}
    >
      <Tabs.Screen
        name="memo"
        options={{
          title: "Memos",
          tabBarIcon: ({ color, size }) => (
            <CreditCard size={size ?? 22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: "Saved",
          tabBarIcon: ({ color, size }) => (
            <Bookmark size={size ?? 22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) => (
            <Settings size={size ?? 22} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
