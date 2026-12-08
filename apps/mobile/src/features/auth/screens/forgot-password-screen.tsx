import { useState } from "react";
import { View } from "react-native";
import { ArrowRight, Mail } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import {
  AuthFooterLink,
  AuthHeader,
  AuthShell,
} from "../components/auth-shell";
import { FormAlert, FormField } from "../components/form-field";
import { useForgotPassword } from "../hooks";
import { forgotPasswordSchema } from "../schemas";

interface ForgotPasswordScreenProps {
  onCodeSent?: (email: string) => void;
  onBack?: () => void;
}

export function ForgotPasswordScreen({
  onBack,
  onCodeSent,
}: ForgotPasswordScreenProps) {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ email?: string; general?: string }>(
    {},
  );

  const { mutate: requestCode, isPending } = useForgotPassword();

  const handleSubmit = () => {
    setErrors({});

    const result = forgotPasswordSchema.safeParse({ email });
    if (!result.success) {
      setErrors({ email: result.error.issues[0]?.message });
      return;
    }

    requestCode(result.data, {
      onSuccess: () => onCodeSent?.(result.data.email.toLowerCase()),
      onError: (error) => setErrors({ general: error.message }),
    });
  };

  return (
    <AuthShell
      footer={
        <>
          <Button
            size="pill"
            onPress={handleSubmit}
            disabled={isPending}
            className="w-full flex-row gap-2"
          >
            <Text className="font-semibold text-base">
              {isPending ? "Sending code..." : "Send reset code"}
            </Text>
            {!isPending ? (
              <ArrowRight size={16} className="text-primary-foreground" />
            ) : null}
          </Button>
          {onBack ? (
            <AuthFooterLink
              prompt="Remembered it?"
              action="Back to sign in"
              onPress={onBack}
            />
          ) : null}
        </>
      }
    >
      <AuthHeader
        eyebrow="RESET PASSWORD"
        title="Forgot your password?"
        subtitle="Enter your institutional email and we'll send you a 6-digit code. It expires in 10 minutes."
        onBack={onBack}
      />

      <View className="gap-5">
        <FormAlert message={errors.general} />

        <FormField
          label="Email"
          icon={Mail}
          placeholder="name@institution.org"
          value={email}
          onChangeText={(val) => {
            setEmail(val);
            if (errors.email) setErrors({});
          }}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          autoCorrect={false}
          returnKeyType="send"
          onSubmitEditing={handleSubmit}
          error={errors.email}
        />
      </View>
    </AuthShell>
  );
}
