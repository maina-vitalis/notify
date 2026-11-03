import { View } from "react-native";
import { Text } from "@/components/ui/text";
import { Badge } from "@/components/ui/badge";

interface SettingsHeaderProps {
  title?: string;
  badgeLabel?: string;
  subText?: string;
}

export function SettingsHeader({
  title = "Settings",
  badgeLabel = "OFFICIAL",
  subText = "Institutional profile & application preferences",
}: SettingsHeaderProps) {
  return (
    <View className="flex-row items-center justify-between pb-3 pt-1">
      <View className="justify-center">
        <View className="flex-row items-center gap-2">
          <Text className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Configuration
          </Text>
          <Badge variant="outline" className="px-2 py-0 h-4 border-border/80">
            <Text className="text-[9px] font-black tracking-widest text-muted-foreground uppercase">
              {badgeLabel}
            </Text>
          </Badge>
        </View>
        <Text className="text-2xl font-black tracking-tight text-foreground -mt-0.5">
          {title}
        </Text>
        {subText ? (
          <Text className="text-xs text-muted-foreground mt-0.5">
            {subText}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

