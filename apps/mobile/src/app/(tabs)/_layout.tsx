import { Tabs } from "expo-router";
import { Platform } from "react-native";
import { CreditCard, Clock, Settings } from "@/components/icons";

export default function TabsLayout() {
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
            ios: "#09090b",
            android: "#09090b",
            default: "#09090b",
          }),
          height: Platform.select({ ios: 88, android: 68, default: 68 }),
          paddingBottom: Platform.select({ ios: 28, android: 10, default: 10 }),
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: "#f4f4f4",
        tabBarInactiveTintColor: "hsl(252 2% 47%)",
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 2,
        },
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
        name="history"
        options={{
          title: "History",
          tabBarIcon: ({ color, size }) => (
            <Clock size={size ?? 22} color={color} />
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

      <Tabs.Screen
        name="create-memo"
        options={{
          href: null,
          tabBarStyle: { display: "none" },
        }}
      />
    </Tabs>
  );
}
