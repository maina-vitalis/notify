import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";
import { Layers } from "@/components/icons";

export default function WorkspacesTab() {
  return (
    <SafeAreaView className="bg-background flex-1">
      <View className="flex-1 items-center justify-center px-8 gap-4">
        <View className="h-16 w-16 rounded-2xl bg-secondary items-center justify-center border border-border/70">
          <Layers size={28} className="text-muted-foreground" />
        </View>
        <Text className="text-xl font-bold text-foreground text-center">
          Departments & Workspaces
        </Text>
        <Text className="text-sm text-muted-foreground text-center leading-relaxed">
          Browse and switch between your institutional departments and
          workspaces.
        </Text>
      </View>
    </SafeAreaView>
  );
}

