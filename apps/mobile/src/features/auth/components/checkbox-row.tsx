import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { Check } from "@/components/icons";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";

/** Tappable checkbox with a label, e.g. "Remember this device". */
export function CheckboxRow({
  checked,
  onToggle,
  error,
  children,
}: {
  checked: boolean;
  onToggle: () => void;
  error?: string;
  children: ReactNode;
}) {
  return (
    <View className="gap-1.5">
      <Pressable
        onPress={onToggle}
        className="flex-row items-start gap-3 py-1 active:opacity-70"
        role="checkbox"
        accessibilityState={{ checked }}
      >
        <View
          className={cn(
            "mt-0.5 h-5 w-5 rounded-md border items-center justify-center",
            checked
              ? "bg-primary border-primary"
              : error
                ? "border-destructive"
                : "border-border",
          )}
        >
          {checked ? (
            <Check
              size={12}
              strokeWidth={3}
              className="text-primary-foreground"
            />
          ) : null}
        </View>
        <Text className="flex-1 text-sm text-muted-foreground leading-relaxed">
          {children}
        </Text>
      </Pressable>
      {error ? (
        <Text className="text-xs font-medium text-destructive ml-8">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
