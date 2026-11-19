import { Clock } from "@/components/icons";
import { Text } from "@/components/ui/text";
import { CreateMemoScreen } from "@/features/memos/screens/create-memo-screen";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function createMemoTab() {
  return (
    <SafeAreaView className="bg-background flex-1">
      <View className="flex-1 items-center justify-center px-8 gap-4">
        <View className="h-16 w-16 rounded-2xl bg-secondary items-center justify-center border border-border/70">
          <Clock size={28} className="text-muted-foreground" />
        </View>
        <Text className="text-xl font-bold text-foreground text-center">
          Create memo
        </Text>
        <Text className="text-sm text-muted-foreground text-center leading-relaxed">
          Your memo timeline and activity history will appear here.
        </Text>
      </View>
    </SafeAreaView>
  );
}
