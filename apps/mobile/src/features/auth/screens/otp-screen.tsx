import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { ArrowLeft, KeyRound, RotateCw, ShieldCheck } from "@/components/icons";
import { otpSchema } from "../schemas";
import type { OtpFormErrors, VerifyOtpResponse } from "../types";
import { cn } from "@/lib/utils";
import { useVerifyOtp } from "../hooks";

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

interface OtpScreenProps {
  email?: string;
  autoSubmit?: boolean;
  onSuccess?: (data: VerifyOtpResponse) => void;
  onBack?: () => void;
  onNavigateToSignIn?: () => void;
  onResendSuccess?: (message: string) => void;
}

export function OtpScreen({
  email = "name@institution.org",
  autoSubmit = true,
  onSuccess,
  onBack,
  onNavigateToSignIn,
  onResendSuccess,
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

  //veryfying the OTP mutation
  const { mutate: performVerify, isPending: isVerifying } = useVerifyOtp({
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

  //fucntion to resend the OTP
  // const { mutate: performResend, isPending: isResending } = useResendOtp({
  //   onSuccess: (data) => {
  //     setCooldown(RESEND_COOLDOWN_SECONDS);
  //     setResendFeedback(data.message);
  //     onResendSuccess?.(data.message);
  //     setErrors({});
  //   },

  //   onError: (error) => {
  //     setErrors({
  //       general:
  //         error.message || "Unable to resend code. Please try again later.",
  //     });
  //   },
  // });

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

    performVerify(result.data);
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

  // const handleResend = () => {
  //   if (cooldown > 0 || isResending) return;
  //   performResend({ email });
  // };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <SafeAreaView className="bg-background flex-1">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={true}
          className="px-5 py-6"
        >
          <View className="flex-1 justify-center max-w-md w-full mx-auto py-6">
            {/* Top Back Navigation (if onBack provided) */}
            {onBack ? (
              <View className="mb-4">
                <Pressable
                  onPress={onBack}
                  hitSlop={10}
                  className="h-10 w-10 rounded-full items-center justify-center border border-border/80 bg-card active:bg-secondary"
                  role="button"
                  accessibilityLabel="Go back"
                >
                  <ArrowLeft size={18} className="text-foreground" />
                </Pressable>
              </View>
            ) : null}

            {/* Top Brand / Purpose Header */}
            <View className="items-center mb-8">
              <Text className="text-foreground text-3xl font-bold tracking-tight text-center">
                Verify your code
              </Text>
              <Text className="text-muted-foreground text-sm text-center mt-1.5 px-4 leading-relaxed">
                We sent a 6-digit confirmation code to{" "}
                <Text className="font-semibold text-foreground">{email}</Text>
              </Text>
            </View>

            {/* General Error Banner */}
            {errors.general ? (
              <View className="mb-4 p-4 rounded-2xl bg-destructive/10 border border-destructive/20 flex-row items-center gap-3">
                <Text className="text-destructive text-sm font-medium flex-1">
                  {errors.general}
                </Text>
              </View>
            ) : null}

            {/* Resend Success Banner */}
            {resendFeedback ? (
              <View className="mb-4 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex-row items-center gap-3">
                <ShieldCheck
                  size={18}
                  className="text-emerald-600 dark:text-emerald-400"
                />
                <Text className="text-emerald-600 dark:text-emerald-400 text-sm font-medium flex-1">
                  {resendFeedback}
                </Text>
              </View>
            ) : null}

            {/* Primary Content Card */}
            <Card className="border border-border/80 shadow-sm bg-card p-2 sm:p-4">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Two-Step Verification</CardTitle>
                <CardDescription>
                  Enter the 6-digit verification code to complete authentication
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6 gap-5">
                {/* 6 Digit Input Group */}
                <View className="gap-2.5">
                  <Pressable
                    onPress={() => inputRef.current?.focus()}
                    className="relative flex-row justify-center items-center gap-2 sm:gap-2.5 py-3"
                    accessibilityRole="text"
                    accessibilityLabel="Enter six digit verification code"
                  >
                    {/* Hidden accessible TextInput covering entire touch target */}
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
                      style={[
                        StyleSheet.absoluteFill,
                        { zIndex: 10, opacity: 0.01 },
                      ]}
                    />

                    {/* 6 Tactile Digit Boxes */}
                    {Array.from({ length: OTP_LENGTH }).map((_, index) => {
                      const digit = code[index] || "";
                      const isCurrentIndex =
                        index === code.length ||
                        (code.length === OTP_LENGTH &&
                          index === OTP_LENGTH - 1);
                      const isBoxActive = isFocused && isCurrentIndex;
                      const isFilled = Boolean(digit);
                      const hasError = Boolean(errors.code);

                      return (
                        <View
                          key={index}
                          className={cn(
                            "flex-1 max-w-[48px] h-13 sm:h-14 rounded-xl border-2 items-center justify-center transition-all",
                            hasError
                              ? "border-destructive bg-destructive/5"
                              : isBoxActive
                                ? "border-foreground bg-background shadow-sm"
                                : isFilled
                                  ? "border-foreground/40 bg-card"
                                  : "border-border/80 bg-secondary/50",
                          )}
                        >
                          {digit ? (
                            <Text
                              className={cn(
                                "text-2xl font-black text-center leading-none",
                                hasError
                                  ? "text-destructive"
                                  : "text-foreground",
                              )}
                            >
                              {digit}
                            </Text>
                          ) : isBoxActive ? (
                            <View className="w-0.5 h-6 bg-foreground rounded-full animate-pulse" />
                          ) : (
                            <View className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                          )}
                        </View>
                      );
                    })}
                  </Pressable>

                  {/* Code-specific error note */}
                  {errors.code ? (
                    <Text className="text-destructive text-xs font-medium ml-1 text-center">
                      {errors.code}
                    </Text>
                  ) : null}
                </View>

                {/* Resend Code Row */}
                <View className="flex-row items-center justify-between pt-1 px-1">
                  <Text className="text-muted-foreground text-xs">
                    Didn't receive the code?
                  </Text>

                  {/* {cooldown > 0 ? (
                    <View className="flex-row items-center gap-1.5">
                      <RotateCw
                        size={12}
                        className="text-muted-foreground animate-spin"
                      />
                      <Text className="text-muted-foreground text-xs font-medium">
                        Resend in {formatTimer(cooldown)}
                      </Text>
                    </View>
                  ) : (
                    <Pressable
                      onPress={handleResend}
                      disabled={isResending}
                      hitSlop={8}
                      role="button"
                    >
                      <Text className="text-foreground text-xs font-semibold hover:underline">
                        {isResending ? "Sending..." : "Resend code"}
                      </Text>
                    </Pressable>
                  )} */}
                </View>

                {/* Primary Pill Verify Button */}
                <Button
                  size="pill"
                  variant="default"
                  onPress={() => handleVerify()}
                  disabled={isVerifying || code.length !== OTP_LENGTH}
                  className="w-full mt-2"
                >
                  <Text className="text-primary-foreground font-semibold text-base">
                    {isVerifying ? "Verifying..." : "Verify Code"}
                  </Text>
                </Button>
              </CardContent>
            </Card>

            {/* Quiet Footer */}
            <View className="mt-8 items-center gap-2">
              <Text className="text-muted-foreground text-xs text-center">
                Need to change your email address?
              </Text>
              <Pressable
                hitSlop={8}
                onPress={onBack || onNavigateToSignIn}
                role="button"
              >
                <Text className="text-foreground text-xs font-semibold hover:underline">
                  Change email address
                </Text>
              </Pressable>

              {onNavigateToSignIn ? (
                <Pressable
                  hitSlop={8}
                  onPress={onNavigateToSignIn}
                  role="button"
                  className="mt-1"
                >
                  <Text className="text-muted-foreground text-xs hover:underline">
                    Back to sign in
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
