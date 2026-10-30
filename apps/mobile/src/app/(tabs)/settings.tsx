import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";
import { Settings } from "@/components/icons";

export default function SettingsTab() {
  return (
    <SafeAreaView className="bg-background flex-1">
      <View className="flex-1 items-center justify-center px-8 gap-4">
        <View className="h-16 w-16 rounded-2xl bg-secondary items-center justify-center border border-border/70">
          <Settings size={28} className="text-muted-foreground" />
        </View>
        <Text className="text-xl font-bold text-foreground text-center">
          Settings
        </Text>
        <Text className="text-sm text-muted-foreground text-center leading-relaxed">
          Manage your account preferences, notifications, and workspace
          configuration.
        </Text>
      </View>
    </SafeAreaView>
  );
}

