import { useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { ArrowRight, Lock, Mail } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { ApiError } from "@/lib/api-error";
import {
  AuthFooterLink,
  AuthHeader,
  AuthShell,
} from "../components/auth-shell";
import { CheckboxRow } from "../components/checkbox-row";
import { FormAlert, FormField } from "../components/form-field";
import { useSignIn } from "../hooks";
import { signInSchema } from "../schemas";
import type { SignInFormData, SignInFormErrors } from "../types";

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
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<SignInFormErrors>({});

  const { mutate: performSignIn, isPending } = useSignIn();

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

    performSignIn(result.data, {
      onSuccess: (data) => {
        onSuccess?.({
          email: data.user.email,
          password,
          rememberMe,
        });
      },
      onError: (error) => {
        // 403 = the account exists but the email is not verified yet
        const needsVerification =
          error instanceof ApiError &&
          error.status === 403 &&
          error.message.toLowerCase().includes("please verify your email");

        if (needsVerification) {
          onRequireOtp?.(email.trim());
          return;
        }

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
  };

  return (
    <AuthShell
      footer={
        <>
          <Button
            size="pill"
            onPress={handleSignIn}
            disabled={isPending}
            className="w-full flex-row gap-2"
          >
            <Text className="font-semibold text-base">
              {isPending ? "Signing in..." : "Sign in"}
            </Text>
            {!isPending ? (
              <ArrowRight size={16} className="text-primary-foreground" />
            ) : null}
          </Button>
          <AuthFooterLink
            prompt="New to Notify?"
            action="Create an account"
            onPress={() => router.replace("/(auth)/sign-up")}
          />
        </>
      }
    >
      <AuthHeader
        eyebrow="SIGN IN"
        title="Welcome back."
        subtitle="Use your institutional email to pick up where you left off."
        onBack={router.canGoBack() ? router.back : undefined}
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
            if (errors.email)
              setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          autoCorrect={false}
          returnKeyType="next"
          error={errors.email}
        />

        <FormField
          label="Password"
          icon={Lock}
          secure
          placeholder="Your password"
          value={password}
          onChangeText={(val) => {
            setPassword(val);
            if (errors.password)
              setErrors((prev) => ({ ...prev, password: undefined }));
          }}
          autoCapitalize="none"
          autoComplete="password"
          autoCorrect={false}
          returnKeyType="go"
          onSubmitEditing={handleSignIn}
          error={errors.password}
          labelAction={
            <Pressable
              onPress={onForgotPassword}
              hitSlop={8}
              role="button"
              className="active:opacity-60"
            >
              <Text className="text-sm font-medium text-muted-foreground">
                Forgot?
              </Text>
            </Pressable>
          }
        />

        <CheckboxRow
          checked={rememberMe}
          onToggle={() => setRememberMe((prev) => !prev)}
        >
          Remember this device for 30 days
        </CheckboxRow>
      </View>
    </AuthShell>
  );
}
