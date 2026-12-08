import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft } from "@/components/icons";
import { Text } from "@/components/ui/text";

/** Keyboard-aware page for auth forms; the footer sits at the bottom on tall screens. */
export function AuthShell({
  children,
  footer,
}: {
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAwareScrollView
        bottomOffset={24}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 max-w-md w-full mx-auto px-6 pt-2 pb-6 gap-8">
          <View className="gap-8">{children}</View>
          <View className="mt-auto gap-2">{footer}</View>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

/** Back button, eyebrow, headline and supporting line for an auth screen. */
export function AuthHeader({
  eyebrow,
  title,
  subtitle,
  onBack,
}: {
  eyebrow: string;
  title: string;
  subtitle?: ReactNode;
  onBack?: () => void;
}) {
  return (
    <View className="gap-8">
      {onBack ? (
        <Pressable
          onPress={onBack}
          hitSlop={8}
          className="h-11 w-11 rounded-full border border-border/70 items-center justify-center active:bg-secondary"
          role="button"
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={18} className="text-foreground" />
        </Pressable>
      ) : (
        <View className="h-11" />
      )}

      <View>
        <Text className="text-xs font-semibold tracking-[3px] text-muted-foreground">
          {eyebrow}
        </Text>
        <Text className="text-[34px] leading-[40px] font-bold tracking-tight text-foreground mt-3">
          {title}
        </Text>
        {subtitle ? (
          <Text className="text-base text-muted-foreground leading-relaxed mt-3">
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/** "Already have an account? Sign in" style link under the main button. */
export function AuthFooterLink({
  prompt,
  action,
  onPress,
}: {
  prompt: string;
  action: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      className="py-3 items-center active:opacity-60"
      role="button"
      accessibilityLabel={action}
    >
      <Text className="text-sm text-muted-foreground">
        {prompt}{" "}
        <Text className="text-sm font-semibold text-foreground">{action}</Text>
      </Text>
    </Pressable>
  );
}
