import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { Search } from "@/components/icons";

interface MemosHeaderProps {
  initials?: string;
  workspaceName?: string;
  onSearchPress?: () => void;
  onProfilePress?: () => void;
}

export function MemosHeader({
  initials = "AK",
  workspaceName = "TVET MEMO",
  onSearchPress,
  onProfilePress,
}: MemosHeaderProps) {
  return (
    <View className="flex-row items-center justify-between pb-3 pt-1">
      {/* Workspace Brand & Avatar */}
      <View className="flex-row items-center gap-3">
        <Pressable
          onPress={onProfilePress}
          className="relative"
          role="button"
          accessibilityLabel="User profile"
        >
          <View className="h-11 w-11 rounded-full bg-foreground items-center justify-center shadow-sm shadow-black/10">
            <Text className="text-background font-bold text-sm tracking-wide">
              {initials}
            </Text>
          </View>
          {/* Active Status Badge Dot */}
          <View className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-background" />
        </Pressable>

        <View className="justify-center">
          <Text className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Official Workspace
          </Text>
          <Text className="text-2xl font-black tracking-tight text-foreground -mt-0.5">
            {workspaceName}
          </Text>
        </View>
      </View>

      {/* Quick Search Action */}
      <Pressable
        onPress={onSearchPress}
        className="h-10 w-10 rounded-full border border-border/80 bg-card items-center justify-center shadow-sm shadow-black/5 active:bg-secondary"
        role="button"
        accessibilityLabel="Search memos"
      >
        <Search size={18} className="text-foreground" />
      </Pressable>
    </View>
  );
}

