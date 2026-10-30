import { View } from "react-native";
import { Text } from "@/components/ui/text";
import { CloudOff } from "@/components/icons";

interface OfflineBannerProps {
  modeText?: string;
  subText?: string;
  badgeLabel?: string;
}

export function OfflineBanner({
  modeText = "Offline Mode",
  subText = "Serving synchronized local cache",
  badgeLabel = "Cached Data",
}: OfflineBannerProps) {
  return (
    <View className="flex-row items-center justify-between rounded-2xl border border-border/80 bg-card p-3 shadow-sm shadow-black/5">
      {/* Icon & Description */}
      <View className="flex-row items-center gap-3 flex-1 pr-2">
        <View className="h-10 w-10 rounded-full bg-red-500/10 items-center justify-center shrink-0">
          <CloudOff size={18} className="text-red-500" />
        </View>

        <View className="flex-1">
          <View className="flex-row items-center gap-1.5">
            <Text className="text-sm font-bold text-foreground">
              {modeText}
            </Text>
            <View className="h-2 w-2 rounded-full bg-red-500" />
          </View>
          <Text className="text-xs text-muted-foreground mt-0.5 leading-tight">
            {subText}
          </Text>
        </View>
      </View>

      {/* Cached Data Pill */}
      <View className="px-3 py-1 rounded-full bg-secondary border border-border/50 shrink-0">
        <Text className="text-xs font-semibold text-secondary-foreground">
          {badgeLabel}
        </Text>
      </View>
    </View>
  );
}

