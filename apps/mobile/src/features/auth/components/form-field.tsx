import { useState, type ReactNode } from "react";
import { Pressable, View, type TextInputProps } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { Eye, EyeOff, ShieldAlert, ShieldCheck } from "@/components/icons";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";

interface FormFieldProps extends TextInputProps {
  label: string;
  icon: LucideIcon;
  error?: string;
  /** Hide the text, with a show/hide toggle. */
  secure?: boolean;
  /** Small action opposite the label, e.g. "Forgot?". */
  labelAction?: ReactNode;
}

/** Labelled input with a leading icon, a focus outline and an inline error. */
export function FormField({
  label,
  icon: Icon,
  error,
  secure,
  labelAction,
  onFocus,
  onBlur,
  className,
  ...inputProps
}: FormFieldProps) {
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-medium text-foreground">{label}</Text>
        {labelAction}
      </View>

      <View className="justify-center">
        <Input
          {...inputProps}
          secureTextEntry={secure && !revealed}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          className={cn(
            "h-14 pl-12 border-transparent bg-secondary/60 dark:bg-secondary/60 shadow-none",
            secure && "pr-12",
            focused && "border-foreground bg-background dark:bg-background",
            error && "border-destructive",
            className,
          )}
        />
        <View className="absolute left-4 pointer-events-none">
          <Icon
            size={18}
            className={
              error
                ? "text-destructive"
                : focused
                  ? "text-foreground"
                  : "text-muted-foreground"
            }
          />
        </View>
        {secure ? (
          <Pressable
            onPress={() => setRevealed((v) => !v)}
            hitSlop={10}
            className="absolute right-4 p-1"
            role="button"
            accessibilityLabel={revealed ? "Hide password" : "Show password"}
          >
            {revealed ? (
              <EyeOff size={18} className="text-muted-foreground" />
            ) : (
              <Eye size={18} className="text-muted-foreground" />
            )}
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Text className="text-xs font-medium text-destructive ml-1">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

/** Form-level message above the fields: an error, or neutral info like "code sent". */
export function FormAlert({
  message,
  tone = "error",
}: {
  message?: string | null;
  tone?: "error" | "info";
}) {
  if (!message) return null;
  const isError = tone === "error";
  const Icon = isError ? ShieldAlert : ShieldCheck;

  return (
    <View
      className={cn(
        "flex-row items-start gap-3 p-4 rounded-2xl",
        isError ? "bg-destructive/10" : "bg-secondary/60",
      )}
    >
      <Icon
        size={18}
        className={cn(
          "mt-0.5",
          isError ? "text-destructive" : "text-foreground",
        )}
      />
      <Text
        className={cn(
          "flex-1 text-sm font-medium leading-relaxed",
          isError ? "text-destructive" : "text-foreground",
        )}
      >
        {message}
      </Text>
    </View>
  );
}
