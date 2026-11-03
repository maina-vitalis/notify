import { type ReactNode } from "react";
import { View } from "react-native";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";

interface SettingsSectionProps {
  title: string;
  actionText?: string;
  onActionPress?: () => void;
  children: ReactNode;
  className?: string;
}

export function SettingsSection({
  title,
  actionText,
  onActionPress,
  children,
  className,
}: SettingsSectionProps) {
  return (
    <View className={cn("gap-2", className)}>
      <View className="flex-row items-center justify-between px-1">
        <Text className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          {title}
        </Text>
        {actionText ? (
          <Text
            onPress={onActionPress}
            className="text-xs font-semibold text-primary"
          >
            {actionText}
          </Text>
        ) : null}
      </View>

      <View className="rounded-3xl border border-border/80 bg-card shadow-sm shadow-black/5 overflow-hidden">
        {children}
      </View>
    </View>
  );
}

