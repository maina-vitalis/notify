import { useState } from "react";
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
import { Check, Eye, EyeOff, Mail } from "@/components/icons";
import { signInSchema } from "../schemas";
import { useSignIn } from "../hooks";
import type { SignInFormData, SignInFormErrors } from "../types";
import { Link, router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";

interface SignInScreenProps {
  onSuccess?: (data: SignInFormData) => void;
  onForgotPassword?: () => void;
  onRequireOtp?: (email: string) => void;
}

export function SignInScreen({
  onSuccess,
  onForgotPassword,
  onRequireOtp,
}: SignInScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<SignInFormErrors>({});
  const queryClient = useQueryClient();

  const { mutate: performSignIn, isPending } = useSignIn({
    onSuccess: (data) => {
      console.log("success full login");
      onSuccess?.({
        email: data.user.email,
        password,
        rememberMe,
      });
      queryClient.setQueryData(["currentUser"], data.user);
    },

    onError: (error: any) => {
      const isForbidden =
        error?.status === 403 ||
        error.error === "Forbidden" ||
        error?.message?.toLowerCase?.().includes("please verify your email");

      if (isForbidden) {
        const targetEmail = error?.email || email.trim();
        onRequireOtp?.(targetEmail);
        return;
      }

      console.log(error);

      const msg =
        error.message || "Unable to sign in. Please verify your credentials.";
      if (msg.toLowerCase().includes("invalid email or password")) {
        setErrors({
          general: msg,
          password: "Check your password",
        });
      } else {
        setErrors({ general: msg });
      }
    },
  });

  const handleSignIn = () => {
    setErrors({});
    const result = signInSchema.safeParse({
      email,
      password,
    });

    if (!result.success) {
      const fieldErrors: SignInFormErrors = {};
      for (const issue of result.error.issues) {
        const fieldName = issue.path[0] as keyof SignInFormErrors;
        if (fieldName && !fieldErrors[fieldName]) {
          fieldErrors[fieldName] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    performSignIn(result.data);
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
            {/* Top Brand Header */}
            <View className="items-center mb-8">
              <Text className="text-foreground text-3xl font-bold tracking-tight text-center">
                Welcome back
              </Text>
              <Text className="text-muted-foreground text-sm text-center mt-1.5 px-4 leading-relaxed">
                Sign in using your institutional email to access your workspace
                and memos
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

            {/* Primary Content Card (Tier 1 Surface Card) */}
            <Card className="border border-border/80 shadow-sm bg-card p-2 sm:p-4">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Account Credentials</CardTitle>
                <CardDescription>
                  Enter your email address and secure password
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-5 gap-4">
                {/* Email Field (replaces Staff Admission Number) */}
                <View className="gap-2">
                  <View className="flex-row items-center justify-between">
                    <Label className="text-foreground font-semibold text-sm">
                      Email Address
                    </Label>
                  </View>

                  <View className="relative justify-center">
                    <Input
                      placeholder="name@institution.org"
                      value={email}
                      onChangeText={(val) => {
                        setEmail(val);
                        if (errors.email)
                          setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      autoCapitalize="none"
                      keyboardType="email-address"
                      autoComplete="email"
                      autoCorrect={false}
                      className={
                        errors.email
                          ? "border-destructive focus-visible:border-destructive"
                          : ""
                      }
                    />
                    <View className="absolute right-4 pointer-events-none">
                      <Mail size={16} className="text-muted-foreground" />
                    </View>
                  </View>

                  {errors.email ? (
                    <Text className="text-destructive text-xs font-medium mt-0.5 ml-1">
                      {errors.email}
                    </Text>
                  ) : null}
                </View>

                {/* Password Field */}
                <View className="gap-2">
                  <View className="flex-row items-center justify-between">
                    <Label className="text-foreground font-semibold text-sm">
                      Password
                    </Label>
                    <Pressable
                      onPress={onForgotPassword}
                      hitSlop={8}
                      role="button"
                    >
                      <Text className="text-foreground text-xs font-semibold">
                        Forgot password?
                      </Text>
                    </Pressable>
                  </View>

                  <View className="relative justify-center">
                    <Input
                      placeholder="••••••••••••"
                      value={password}
                      onChangeText={(val) => {
                        setPassword(val);
                        if (errors.password)
                          setErrors((prev) => ({
                            ...prev,
                            password: undefined,
                          }));
                      }}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      className={
                        errors.password
                          ? "border-destructive focus-visible:border-destructive"
                          : ""
                      }
                    />
                    <Pressable
                      onPress={() => setShowPassword((prev) => !prev)}
                      hitSlop={10}
                      className="absolute right-4 p-1"
                      role="button"
                      accessibilityLabel={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={18} className="text-muted-foreground" />
                      ) : (
                        <Eye size={18} className="text-muted-foreground" />
                      )}
                    </Pressable>
                  </View>

                  {errors.password ? (
                    <Text className="text-destructive text-xs font-medium mt-0.5 ml-1">
                      {errors.password}
                    </Text>
                  ) : null}
                </View>

                {/* Tactile Remember Device Toggle */}
                <Pressable
                  onPress={() => setRememberMe((prev) => !prev)}
                  className="flex-row items-center gap-3 py-1"
                  role="checkbox"
                  accessibilityState={{ checked: rememberMe }}
                >
                  <View
                    className={`h-5 w-5 rounded-md border items-center justify-center ${
                      rememberMe
                        ? "bg-primary border-primary"
                        : "border-border bg-card"
                    }`}
                  >
                    {rememberMe ? (
                      <Check
                        size={12}
                        className="text-primary-foreground"
                        strokeWidth={3}
                      />
                    ) : null}
                  </View>
                  <Text className="text-foreground text-sm font-medium select-none">
                    Remember this device for 30 days
                  </Text>
                </Pressable>

                {/* Primary Pill Sign In Button */}
                <Button
                  size="pill"
                  variant="default"
                  onPress={handleSignIn}
                  disabled={isPending}
                  className="w-full mt-2"
                >
                  <Text className="text-primary-foreground font-semibold text-base">
                    {isPending ? "Signing in..." : "Sign In"}
                  </Text>
                </Button>
              </CardContent>
            </Card>

            {/* Quiet Footer / Support info */}
            <View className="mt-8 items-center gap-2">
              <Text className="text-muted-foreground text-xs text-center">
                Need an account?
              </Text>
              <Pressable
                hitSlop={8}
                onPress={() => router.push("/(auth)/sign-up")}
              >
                <Text className="text-primary font-semibold">
                  Create Account
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
