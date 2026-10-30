import { Tabs } from "expo-router";
import { Platform, View } from "react-native";
import { CreditCard, Clock, Layers, Settings } from "@/components/icons";
import { Text } from "@/components/ui/text";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: Platform.select({
            ios: "hsl(240 3% 89%)",
            android: "hsl(240 3% 89%)",
            default: "hsl(240 3% 89%)",
          }),
          backgroundColor: Platform.select({
            ios: "hsl(0 0% 100%)",
            android: "hsl(0 0% 100%)",
            default: "hsl(0 0% 100%)",
          }),
          height: Platform.select({ ios: 88, android: 64, default: 64 }),
          paddingBottom: Platform.select({ ios: 28, android: 8, default: 8 }),
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: "hsl(0 0% 0%)",
        tabBarInactiveTintColor: "hsl(252 2% 47%)",
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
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
        name="workspaces"
        options={{
          title: "Workspaces",
          tabBarIcon: ({ color, size }) => (
            <Layers size={size ?? 22} color={color} />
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

