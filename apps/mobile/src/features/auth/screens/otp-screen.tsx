import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { ArrowRight } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import {
  AuthFooterLink,
  AuthHeader,
  AuthShell,
} from "../components/auth-shell";
import { FormAlert } from "../components/form-field";
import { useResendOtp, useVerifyOtp } from "../hooks";
import { otpSchema } from "../schemas";
import type { OtpFormErrors, VerifyOtpResponse } from "../types";

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

interface OtpScreenProps {
  email?: string;
  autoSubmit?: boolean;
  onSuccess?: (data: VerifyOtpResponse) => void;
  onBack?: () => void;
  onNavigateToSignIn?: () => void;
}

export function OtpScreen({
  email = "name@institution.org",
  autoSubmit = true,
  onSuccess,
  onBack,
  onNavigateToSignIn,
}: OtpScreenProps) {
  const [code, setCode] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [errors, setErrors] = useState<OtpFormErrors>({});
  const [resendFeedback, setResendFeedback] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  // Resend countdown timer
  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [cooldown]);

  const { mutate: performVerify, isPending: isVerifying } = useVerifyOtp();
  const { mutate: performResend, isPending: isResending } = useResendOtp();

  //function to verify the OTP
  const handleVerify = (codeToVerify: string = code) => {
    setErrors({});
    setResendFeedback(null);

    const result = otpSchema.safeParse({
      code: codeToVerify,
      email,
    });

    if (!result.success) {
      const fieldErrors: OtpFormErrors = {};
      for (const issue of result.error.issues) {
        if (issue.path[0] === "code") {
          fieldErrors.code = issue.message;
        } else {
          fieldErrors.general = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    performVerify(result.data, {
      onSuccess: (data) => {
        onSuccess?.(data);
      },
      onError: (error) => {
        setErrors({
          general:
            error.message ||
            "Invalid verification code. Please check and try again.",
        });
      },
    });
  };

  const handleCodeChange = (text: string) => {
    const digitsOnly = text.replace(/[^0-9]/g, "").slice(0, OTP_LENGTH);
    setCode(digitsOnly);

    if (errors.code || errors.general) {
      setErrors({});
    }

    if (autoSubmit && digitsOnly.length === OTP_LENGTH) {
      handleVerify(digitsOnly);
    }
  };

  const handleResend = () => {
    if (cooldown > 0 || isResending) return;
    performResend(email, {
      onSuccess: (data) => {
        setCooldown(RESEND_COOLDOWN_SECONDS);
        setResendFeedback(data.message);
        setErrors({});
      },
      onError: (error) => {
        setErrors({
          general:
            error.message || "Unable to resend code. Please try again later.",
        });
      },
    });
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const changeEmail = onBack ?? onNavigateToSignIn;

  return (
    <AuthShell
      footer={
        <>
          <Button
            size="pill"
            onPress={() => handleVerify()}
            disabled={isVerifying || code.length !== OTP_LENGTH}
            className="w-full flex-row gap-2"
          >
            <Text className="font-semibold text-base">
              {isVerifying ? "Verifying..." : "Verify"}
            </Text>
            {!isVerifying ? (
              <ArrowRight size={16} className="text-primary-foreground" />
            ) : null}
          </Button>
          {changeEmail ? (
            <AuthFooterLink
              prompt="Wrong email?"
              action="Change it"
              onPress={changeEmail}
            />
          ) : null}
        </>
      }
    >
      <AuthHeader
        eyebrow="VERIFY EMAIL"
        title="Check your inbox."
        subtitle={
          <>
            We sent a 6-digit code to{" "}
            <Text className="text-base font-semibold text-foreground">
              {email}
            </Text>
          </>
        }
        onBack={onBack ?? onNavigateToSignIn}
      />

      <View className="gap-5">
        <FormAlert message={errors.general} />
        <FormAlert message={resendFeedback} tone="info" />

        <View className="gap-2.5">
          <Pressable
            onPress={() => inputRef.current?.focus()}
            className="relative flex-row justify-between items-center gap-2"
            accessibilityLabel="Enter six digit verification code"
          >
            {/* one hidden input covers the boxes, so paste and SMS autofill work */}
            <TextInput
              ref={inputRef}
              value={code}
              onChangeText={handleCodeChange}
              maxLength={OTP_LENGTH}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="one-time-code"
              autoFocus={true}
              caretHidden={true}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              style={[StyleSheet.absoluteFill, { zIndex: 10, opacity: 0.01 }]}
            />

            {Array.from({ length: OTP_LENGTH }).map((_, index) => {
              const digit = code[index] || "";
              const isCurrentIndex =
                index === code.length ||
                (code.length === OTP_LENGTH && index === OTP_LENGTH - 1);
              const isBoxActive = isFocused && isCurrentIndex;
              const hasError = Boolean(errors.code || errors.general);

              return (
                <View
                  key={`otp-box-${index}`}
                  className={cn(
                    "flex-1 max-w-[52px] h-16 rounded-2xl border items-center justify-center",
                    hasError
                      ? "border-destructive bg-destructive/5"
                      : isBoxActive
                        ? "border-foreground bg-background"
                        : digit
                          ? "border-border bg-background"
                          : "border-transparent bg-secondary/60",
                  )}
                >
                  {digit ? (
                    <Text
                      className={cn(
                        "text-2xl font-bold",
                        hasError ? "text-destructive" : "text-foreground",
                      )}
                    >
                      {digit}
                    </Text>
                  ) : isBoxActive ? (
                    <View className="w-0.5 h-6 bg-foreground rounded-full" />
                  ) : null}
                </View>
              );
            })}
          </Pressable>

          {errors.code ? (
            <Text className="text-xs font-medium text-destructive ml-1">
              {errors.code}
            </Text>
          ) : null}
        </View>

        {/* resend */}
        <View className="flex-row items-center gap-1.5">
          <Text className="text-sm text-muted-foreground">
            Didn&apos;t get it?
          </Text>
          {cooldown > 0 ? (
            <Text className="text-sm text-muted-foreground">
              Resend in {formatTimer(cooldown)}
            </Text>
          ) : (
            <Pressable
              onPress={handleResend}
              disabled={isResending}
              hitSlop={8}
              role="button"
              className="active:opacity-60"
            >
              <Text className="text-sm font-semibold text-foreground">
                {isResending ? "Sending..." : "Resend code"}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </AuthShell>
  );
}
