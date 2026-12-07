import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";
import { useChangePassword } from "../hooks/use-settings";
import {
  changePasswordSchema,
  type ChangePasswordSchemaType,
} from "../schemas/profile.schema";

type Field = keyof ChangePasswordSchemaType;
type FormErrors = Partial<Record<Field | "general", string>>;

const EMPTY_FORM: ChangePasswordSchemaType = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

interface PasswordFieldProps {
  label: string;
  value: string;
  error?: string;
  hint?: string;
  autoComplete: "current-password" | "new-password";
  autoFocus?: boolean;
  onChangeText: (value: string) => void;
}

/** A labelled password input with its own error (or hint) underneath. */
function PasswordField({
  label,
  value,
  error,
  hint,
  autoComplete,
  autoFocus,
  onChangeText,
}: PasswordFieldProps) {
  return (
    <View className="gap-2">
      <Label className="text-foreground font-semibold text-sm">{label}</Label>
      <Input
        value={value}
        onChangeText={onChangeText}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={autoComplete}
        textContentType={
          autoComplete === "current-password" ? "password" : "newPassword"
        }
        autoFocus={autoFocus}
        className={error ? "border-destructive" : ""}
      />
      {error ? (
        <Text className="text-destructive text-xs font-medium ml-1">
          {error}
        </Text>
      ) : hint ? (
        <Text className="text-muted-foreground text-xs ml-1">{hint}</Text>
      ) : null}
    </View>
  );
}

interface ChangePasswordScreenProps {
  onDone: () => void;
}

/**
 * Change the password with the current one. On success the API signs out
 * every other device; this one keeps working with the new tokens.
 */
export function ChangePasswordScreen({ onDone }: ChangePasswordScreenProps) {
  const { mutate: changePassword, isPending } = useChangePassword();
  const [values, setValues] = useState<ChangePasswordSchemaType>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});

  const setField = (field: Field) => (value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    // typing in a field clears its own error and the banner
    if (errors[field] || errors.general) {
      setErrors((prev) => ({
        ...prev,
        [field]: undefined,
        general: undefined,
      }));
    }
  };

  const handleSave = () => {
    setErrors({});

    const result = changePasswordSchema.safeParse(values);
    if (!result.success) {
      const fieldErrors: FormErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as Field | undefined;
        // keep the first message per field
        if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    changePassword(
      {
        currentPassword: result.data.currentPassword,
        newPassword: result.data.newPassword,
      },
      {
        onSuccess: () => {
          Alert.alert(
            "Password changed",
            "You've been signed out on your other devices.",
          );
          onDone();
        },
        onError: (error) => setErrors({ general: error.message }),
      },
    );
  };

  return (
    <SafeAreaView className="bg-background flex-1" edges={["bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView keyboardShouldPersistTaps="handled" className="px-5 pt-6">
          <View className="max-w-md w-full mx-auto gap-5 pb-8">
            {errors.general ? (
              <View className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20">
                <Text className="text-destructive text-sm font-medium">
                  {errors.general}
                </Text>
              </View>
            ) : null}

            <PasswordField
              label="Current password"
              value={values.currentPassword}
              error={errors.currentPassword}
              autoComplete="current-password"
              autoFocus
              onChangeText={setField("currentPassword")}
            />

            <PasswordField
              label="New password"
              value={values.newPassword}
              error={errors.newPassword}
              hint="At least 8 characters."
              autoComplete="new-password"
              onChangeText={setField("newPassword")}
            />

            <PasswordField
              label="Confirm new password"
              value={values.confirmPassword}
              error={errors.confirmPassword}
              autoComplete="new-password"
              onChangeText={setField("confirmPassword")}
            />

            <Text className="text-muted-foreground text-xs ml-1">
              You&apos;ll stay signed in here. Every other device will be signed
              out.
            </Text>

            <Button onPress={handleSave} disabled={isPending}>
              <Text>{isPending ? "Changing..." : "Change password"}</Text>
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
