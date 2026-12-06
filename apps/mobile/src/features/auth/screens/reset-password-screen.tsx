import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";
import { ArrowLeft, Eye, EyeOff } from "@/components/icons";
import { resetPasswordSchema } from "../schemas";
import { useForgotPassword, useResetPassword } from "../hooks";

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
  const [showPassword, setShowPassword] = useState(false);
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
            <Pressable
              onPress={onBack}
              hitSlop={8}
              role="button"
              className="flex-row items-center gap-1.5 mb-6"
            >
              <ArrowLeft size={16} className="text-muted-foreground" />
              <Text className="text-muted-foreground text-sm">Back</Text>
            </Pressable>

            <View className="items-center mb-8">
              <Text className="text-foreground text-3xl font-bold tracking-tight text-center">
                Choose a new password
              </Text>
              <Text className="text-muted-foreground text-sm text-center mt-1.5 px-4 leading-relaxed">
                Enter the 6-digit code sent to{" "}
                <Text className="text-foreground font-semibold">{email}</Text>
              </Text>
            </View>

            {errors.general ? (
              <View className="mb-4 p-4 rounded-2xl bg-destructive/10 border border-destructive/20">
                <Text className="text-destructive text-sm font-medium">
                  {errors.general}
                </Text>
              </View>
            ) : null}

            {notice ? (
              <View className="mb-4 p-4 rounded-2xl bg-muted border border-border">
                <Text className="text-foreground text-sm">{notice}</Text>
              </View>
            ) : null}

            <Card className="border border-border/80 shadow-sm bg-card p-2 sm:p-4">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Reset password</CardTitle>
                <CardDescription>
                  You&apos;ll be signed out on all your devices
                </CardDescription>
              </CardHeader>

              <CardContent className="gap-4">
                {/* Code */}
                <View className="gap-2">
                  <View className="flex-row items-center justify-between">
                    <Label className="text-foreground font-semibold text-sm">
                      Reset code
                    </Label>
                    <Pressable
                      onPress={handleResend}
                      disabled={cooldown > 0 || isResending}
                      hitSlop={8}
                      role="button"
                    >
                      <Text
                        className={
                          cooldown > 0
                            ? "text-muted-foreground text-xs"
                            : "text-foreground text-xs font-semibold"
                        }
                      >
                        {cooldown > 0
                          ? `Resend in ${cooldown}s`
                          : isResending
                            ? "Sending..."
                            : "Resend code"}
                      </Text>
                    </Pressable>
                  </View>
                  <Input
                    placeholder="123456"
                    value={code}
                    onChangeText={(val) => {
                      setCode(val.replace(/[^0-9]/g, "").slice(0, 6));
                      clearError("code");
                    }}
                    keyboardType="number-pad"
                    autoComplete="one-time-code"
                    textContentType="oneTimeCode"
                    maxLength={6}
                    className={errors.code ? "border-destructive" : ""}
                  />
                  {errors.code ? (
                    <Text className="text-destructive text-xs font-medium mt-0.5 ml-1">
                      {errors.code}
                    </Text>
                  ) : null}
                </View>

                {/* New password */}
                <View className="gap-2">
                  <Label className="text-foreground font-semibold text-sm">
                    New password
                  </Label>
                  <View className="relative justify-center">
                    <Input
                      placeholder="At least 8 characters"
                      value={newPassword}
                      onChangeText={(val) => {
                        setNewPassword(val);
                        clearError("newPassword");
                      }}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoComplete="new-password"
                      textContentType="newPassword"
                      className={errors.newPassword ? "border-destructive" : ""}
                    />
                    <Pressable
                      onPress={() => setShowPassword((v) => !v)}
                      hitSlop={8}
                      className="absolute right-4"
                    >
                      {showPassword ? (
                        <EyeOff size={16} className="text-muted-foreground" />
                      ) : (
                        <Eye size={16} className="text-muted-foreground" />
                      )}
                    </Pressable>
                  </View>
                  {errors.newPassword ? (
                    <Text className="text-destructive text-xs font-medium mt-0.5 ml-1">
                      {errors.newPassword}
                    </Text>
                  ) : null}
                </View>

                {/* Confirm */}
                <View className="gap-2">
                  <Label className="text-foreground font-semibold text-sm">
                    Confirm new password
                  </Label>
                  <Input
                    placeholder="Type it again"
                    value={confirmPassword}
                    onChangeText={(val) => {
                      setConfirmPassword(val);
                      clearError("confirmPassword");
                    }}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete="new-password"
                    onSubmitEditing={handleReset}
                    className={
                      errors.confirmPassword ? "border-destructive" : ""
                    }
                  />
                  {errors.confirmPassword ? (
                    <Text className="text-destructive text-xs font-medium mt-0.5 ml-1">
                      {errors.confirmPassword}
                    </Text>
                  ) : null}
                </View>

                <Button onPress={handleReset} disabled={isPending}>
                  <Text>{isPending ? "Resetting..." : "Reset password"}</Text>
                </Button>
              </CardContent>
            </Card>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
