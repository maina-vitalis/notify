import { useState } from "react";
import { useForgotPassword } from "../hooks";
import { forgotPasswordSchema } from "../schemas";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { ArrowLeft, Mail } from "@/components/icons";
import { Text } from "@/components/ui/text";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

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
              <Text className="text-muted-foreground text-sm">
                Back to sign in
              </Text>
            </Pressable>

            <View className="items-center mb-8">
              <Text className="text-foreground text-3xl font-bold tracking-tight text-center">
                Forgot password?
              </Text>
              <Text className="text-muted-foreground text-sm text-center mt-1.5 px-4 leading-relaxed">
                Enter your institutional email and we&apos;ll send you a 6-digit
                code to reset it
              </Text>
            </View>

            {errors.general ? (
              <View className="mb-4 p-4 rounded-2xl bg-destructive/10 border border-destructive/20">
                <Text className="text-destructive text-sm font-medium">
                  {errors.general}
                </Text>
              </View>
            ) : null}

            <Card className="border border-border/80 shadow-sm bg-card p-2 sm:p-4">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Reset your password</CardTitle>
                <CardDescription>
                  The code expires in 10 minutes
                </CardDescription>
              </CardHeader>

              <CardContent className="gap-4">
                <View className="gap-2">
                  <Label className="text-foreground font-semibold text-sm">
                    Email Address
                  </Label>
                  <View className="relative justify-center">
                    <Input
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
                      onSubmitEditing={handleSubmit}
                      className={errors.email ? "border-destructive" : ""}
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

                <Button onPress={handleSubmit} disabled={isPending}>
                  <Text>
                    {isPending ? "Sending code..." : "Send reset code"}
                  </Text>
                </Button>
              </CardContent>
            </Card>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
