import { type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { ChevronRight } from "@/components/icons";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

interface SettingsRowProps {
  icon?: ReactNode;
  iconBgColor?: string;
  title: string;
  subtitle?: string;
  value?: string;
  type?: "link" | "toggle" | "action";
  enabled?: boolean;
  onToggle?: (val: boolean) => void;
  onPress?: () => void;
  isDestructive?: boolean;
  showDivider?: boolean;
}

export function SettingsRow({
  icon,
  iconBgColor,
  title,
  subtitle,
  value,
  type = "link",
  enabled = false,
  onToggle,
  onPress,
  isDestructive = false,
  showDivider = true,
}: SettingsRowProps) {
  const content = (
    <View
      className={cn(
        "flex-row items-center justify-between p-3.5 sm:p-4",
        showDivider && "border-b border-border/60",
      )}
    >
      <View className="flex-row items-center gap-3 flex-1 mr-3">
        {icon ? (
          <View
            className={cn(
              "h-9 w-9 rounded-xl items-center justify-center border border-border/60",
              iconBgColor || "bg-secondary",
            )}
          >
            {icon}
          </View>
        ) : null}

        <View className="flex-1">
          <Text
            className={cn(
              "text-sm font-semibold tracking-tight",
              isDestructive ? "text-destructive" : "text-foreground",
            )}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text className="text-xs text-muted-foreground mt-0.5 leading-snug">
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Right-hand control */}
      {type === "toggle" ? (
        <Switch checked={enabled} onCheckedChange={onToggle ?? (() => {})} />
      ) : type === "link" ? (
        <View className="flex-row items-center gap-1.5">
          {value ? (
            <Text className="text-xs font-medium text-muted-foreground">
              {value}
            </Text>
          ) : null}
          <ChevronRight size={16} className="text-muted-foreground/80" />
        </View>
      ) : value ? (
        <Text className="text-xs font-semibold text-muted-foreground">
          {value}
        </Text>
      ) : null}
    </View>
  );

  if (type === "toggle") {
    return <View>{content}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      role="button"
      accessibilityLabel={title}
      // press feedback lives here, not on the inner View: an active: class on a
      // plain View makes it grab the touch, so onPress would never fire
      className="active:bg-secondary/40"
    >
      {content}
    </Pressable>
  );
}
