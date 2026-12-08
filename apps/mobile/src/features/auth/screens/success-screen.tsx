import { View } from "react-native";
import { ArrowRight, Check, Mail } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { AuthShell } from "../components/auth-shell";

const NEXT_STEPS = [
  {
    title: "Sign in",
    body: "Use the email and password you just set up.",
  },
  {
    title: "Allow notifications",
    body: "So urgent memos reach you the moment they are sent.",
  },
  {
    title: "Read your memos",
    body: "Everything sent to your role and department lands in your inbox.",
  },
];

interface SuccessScreenProps {
  email?: string;
  title?: string;
  description?: string;
  onProceedToLogin?: () => void;
}

export function SuccessScreen({
  email,
  title = "You're verified.",
  description = "Your institutional email is confirmed. Sign in to see the memos meant for you.",
  onProceedToLogin,
}: SuccessScreenProps) {
  return (
    <AuthShell
      footer={
        <Button
          size="pill"
          onPress={onProceedToLogin}
          className="w-full flex-row gap-2"
        >
          <Text className="font-semibold text-base">Continue to sign in</Text>
          <ArrowRight size={16} className="text-primary-foreground" />
        </Button>
      }
    >
      <View className="pt-11">
        <View className="h-16 w-16 rounded-full bg-primary items-center justify-center">
          <Check
            size={28}
            strokeWidth={3}
            className="text-primary-foreground"
          />
        </View>

        <Text className="text-xs font-semibold tracking-[3px] text-muted-foreground mt-8">
          ALL SET
        </Text>
        <Text className="text-[34px] leading-[40px] font-bold tracking-tight text-foreground mt-3">
          {title}
        </Text>
        <Text className="text-base text-muted-foreground leading-relaxed mt-3">
          {description}
        </Text>
      </View>

      {email ? (
        <View className="flex-row items-center gap-3 p-4 rounded-2xl bg-secondary/60">
          <Mail size={18} className="text-muted-foreground" />
          <Text
            numberOfLines={1}
            className="flex-1 text-sm font-medium text-foreground"
          >
            {email}
          </Text>
          <View className="flex-row items-center gap-1 px-2.5 py-1 rounded-full bg-background border border-border/60">
            <Check size={12} strokeWidth={3} className="text-foreground" />
            <Text className="text-xs font-semibold text-foreground">
              Verified
            </Text>
          </View>
        </View>
      ) : null}

      <View>
        <Text className="text-sm font-semibold text-foreground mb-1">
          What happens next
        </Text>
        {NEXT_STEPS.map(({ title: stepTitle, body }, index) => (
          <View
            key={stepTitle}
            className="flex-row gap-4 py-4 border-b border-border/60"
          >
            <Text className="text-xs font-semibold text-muted-foreground pt-0.5 w-6">
              {String(index + 1).padStart(2, "0")}
            </Text>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-foreground">
                {stepTitle}
              </Text>
              <Text className="text-sm text-muted-foreground leading-relaxed mt-0.5">
                {body}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </AuthShell>
  );
}
