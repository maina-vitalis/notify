import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { ArrowRight, KeyRound, Lock } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { AuthHeader, AuthShell } from "../components/auth-shell";
import { FormAlert, FormField } from "../components/form-field";
import { useForgotPassword, useResetPassword } from "../hooks";
import { resetPasswordSchema } from "../schemas";

const RESEND_COOLDOWN_SECONDS = 60;

type ResetErrors = {
  code?: string;
  newPassword?: string;
  confirmPassword?: string;
  general?: string;
};

interface ResetPasswordScreenProps {
  email: string;
  onPasswordReset?: () => void;
  onBack?: () => void;
}

export function ResetPasswordScreen({
  email,
  onPasswordReset,
  onBack,
}: ResetPasswordScreenProps) {
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<ResetErrors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  const { mutate: reset, isPending } = useResetPassword();
  const { mutate: resend, isPending: isResending } = useForgotPassword();

  // resend countdown, same as the OTP screen
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const clearError = (field: keyof ResetErrors) => {
    if (errors[field] || errors.general) {
      setErrors((prev) => ({
        ...prev,
        [field]: undefined,
        general: undefined,
      }));
    }
  };

  const handleReset = () => {
    setErrors({});
    setNotice(null);

    const result = resetPasswordSchema.safeParse({
      code,
      newPassword,
      confirmPassword,
    });

    if (!result.success) {
      const fieldErrors: ResetErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof ResetErrors;
        if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    reset(
      { email, code: result.data.code, newPassword: result.data.newPassword },
      {
        onSuccess: () => onPasswordReset?.(),
        onError: (error) => {
          // a wrong, expired or locked-out code all come back as this message
          if (error.message.toLowerCase().includes("reset code")) {
            setErrors({
              code: "This code is wrong or has expired. Request a new one.",
            });
          } else {
            setErrors({ general: error.message });
          }
        },
      },
    );
  };

  const handleResend = () => {
    if (cooldown > 0 || isResending) return;
    setErrors({});
    resend(
      { email },
      {
        onSuccess: () => {
          setCode("");
          setCooldown(RESEND_COOLDOWN_SECONDS);
          setNotice("A new code is on its way. The old one no longer works.");
        },
        onError: (error) => setErrors({ general: error.message }),
      },
    );
  };

  return (
    <AuthShell
      footer={
        <Button
          size="pill"
          onPress={handleReset}
          disabled={isPending}
          className="w-full flex-row gap-2"
        >
          <Text className="font-semibold text-base">
            {isPending ? "Resetting..." : "Reset password"}
          </Text>
          {!isPending ? (
            <ArrowRight size={16} className="text-primary-foreground" />
          ) : null}
        </Button>
      }
    >
      <AuthHeader
        eyebrow="RESET PASSWORD"
        title="Choose a new password."
        subtitle={
          <>
            Enter the code we sent to{" "}
            <Text className="text-base font-semibold text-foreground">
              {email}
            </Text>
            . You&apos;ll be signed out on all your devices.
          </>
        }
        onBack={onBack}
      />

      <View className="gap-5">
        <FormAlert message={errors.general} />
        <FormAlert message={notice} tone="info" />

        <FormField
          label="Reset code"
          icon={KeyRound}
          placeholder="6-digit code"
          value={code}
          onChangeText={(val) => {
            setCode(val.replace(/[^0-9]/g, "").slice(0, 6));
            clearError("code");
          }}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={6}
          error={errors.code}
          labelAction={
            <Pressable
              onPress={handleResend}
              disabled={cooldown > 0 || isResending}
              hitSlop={8}
              role="button"
              className="active:opacity-60"
            >
              <Text
                className={
                  cooldown > 0
                    ? "text-sm text-muted-foreground"
                    : "text-sm font-semibold text-foreground"
                }
              >
                {cooldown > 0
                  ? `Resend in ${cooldown}s`
                  : isResending
                    ? "Sending..."
                    : "Resend code"}
              </Text>
            </Pressable>
          }
        />

        <FormField
          label="New password"
          icon={Lock}
          secure
          placeholder="At least 8 characters"
          value={newPassword}
          onChangeText={(val) => {
            setNewPassword(val);
            clearError("newPassword");
          }}
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          error={errors.newPassword}
        />

        <FormField
          label="Confirm new password"
          icon={Lock}
          secure
          placeholder="Type it again"
          value={confirmPassword}
          onChangeText={(val) => {
            setConfirmPassword(val);
            clearError("confirmPassword");
          }}
          autoCapitalize="none"
          autoComplete="new-password"
          returnKeyType="go"
          onSubmitEditing={handleReset}
          error={errors.confirmPassword}
        />
      </View>
    </AuthShell>
  );
}
