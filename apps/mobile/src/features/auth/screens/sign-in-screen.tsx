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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  CheckmarkIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  ShieldIcon,
} from "@/components/icons";
import type { SignInFormData, SignInFormErrors } from "../types";

interface SignInScreenProps {
  onSuccess?: (data: SignInFormData) => void;
  onForgotPassword?: () => void;
  onSSO?: () => void;
}

export function SignInScreen({
  onSuccess,
  onForgotPassword,
  onSSO,
}: SignInScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<SignInFormErrors>({});

  const validate = (): boolean => {
    const newErrors: SignInFormErrors = {};

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignIn = async () => {
    if (!validate()) return;

    setIsLoading(true);
    setErrors({});

    try {
      // Simulate authentication request
      await new Promise((resolve) => setTimeout(resolve, 800));
      onSuccess?.({
        email: email.trim(),
        password,
        rememberMe,
      });
    } catch {
      setErrors({
        general: "Unable to sign in. Please verify your credentials.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="bg-background flex-1">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          className="px-5 py-6"
        >
          <View className="flex-1 justify-center max-w-md w-full mx-auto py-4">
            {/* Top Brand Header */}
            <View className="items-center mb-8">
              {/* Tactile App Emblem */}
              <View className="h-14 w-14 rounded-2xl bg-primary items-center justify-center shadow-sm mb-4">
                <Text className="text-primary-foreground font-bold text-2xl tracking-tighter">
                  N
                </Text>
              </View>

              {/* Neo-Tactile Pill Badge */}
              <Badge variant="secondary" className="mb-3 px-3 py-1">
                <Text className="text-secondary-foreground text-xs font-semibold tracking-wide uppercase">
                  Workspace Access
                </Text>
              </Badge>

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
                    <Text className="text-muted-foreground text-xs">
                      Replaces Staff ID
                    </Text>
                  </View>

                  <View className="relative justify-center">
                    <Input
                      placeholder="name@institution.org"
                      value={email}
                      onChangeText={(val) => {
                        setEmail(val);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      autoCapitalize="none"
                      keyboardType="email-address"
                      autoComplete="email"
                      autoCorrect={false}
                      className={errors.email ? "border-destructive focus-visible:border-destructive" : ""}
                    />
                    <View className="absolute right-4 text-muted-foreground pointer-events-none">
                      <MailIcon size={16} />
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
                      <Text className="text-foreground text-xs font-semibold underline-offset-4 hover:underline">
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
                        if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      className={errors.password ? "border-destructive focus-visible:border-destructive" : ""}
                    />
                    <Pressable
                      onPress={() => setShowPassword((prev) => !prev)}
                      hitSlop={10}
                      className="absolute right-4 p-1"
                      role="button"
                      accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOffIcon size={18} className="text-muted-foreground" />
                      ) : (
                        <EyeIcon size={18} className="text-muted-foreground" />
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
                    className={`h-5 w-5 rounded-md border items-center justify-center transition-colors ${
                      rememberMe
                        ? "bg-primary border-primary"
                        : "border-border bg-card"
                    }`}
                  >
                    {rememberMe ? <CheckmarkIcon size={10} /> : null}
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
                  disabled={isLoading}
                  className="w-full mt-2"
                >
                  <Text className="text-primary-foreground font-semibold text-base">
                    {isLoading ? "Signing in..." : "Sign In"}
                  </Text>
                </Button>
              </CardContent>
            </Card>

            {/* Inset Divider */}
            <View className="my-6 flex-row items-center gap-3 px-2">
              <Separator className="flex-1" />
              <Text className="text-muted-foreground text-xs uppercase font-semibold tracking-wider">
                Or continue with
              </Text>
              <Separator className="flex-1" />
            </View>

            {/* Secondary Inset Pill for SSO / Enterprise */}
            <Button
              size="pill"
              variant="secondary"
              onPress={onSSO}
              className="w-full"
            >
              <ShieldIcon size={16} className="text-secondary-foreground" />
              <Text className="text-secondary-foreground font-semibold text-sm">
                Single Sign-On (SSO)
              </Text>
            </Button>

            {/* Quiet Footer / Support info */}
            <View className="mt-8 items-center gap-2">
              <Text className="text-muted-foreground text-xs text-center">
                Need an account or help logging in?
              </Text>
              <Pressable hitSlop={8}>
                <Text className="text-foreground text-xs font-semibold">
                  Contact IT Administrator
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
