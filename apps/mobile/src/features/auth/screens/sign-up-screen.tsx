import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { ArrowRight, Building, Lock, Mail, User } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import {
  AuthFooterLink,
  AuthHeader,
  AuthShell,
} from "../components/auth-shell";
import { CheckboxRow } from "../components/checkbox-row";
import { DepartmentPicker } from "../components/department-picker";
import { FormAlert, FormField } from "../components/form-field";
import { useInstitutionLookup, useSignUp } from "../hooks";
import { signUpSchema } from "../schemas";
import type {
  InstitutionLookupResponse,
  SignUpFormData,
  SignUpFormErrors,
  SignUpPayload,
} from "../types";

interface SignUpScreenProps {
  onSuccess?: (data: SignUpFormData) => void;
}

export function SignUpScreen({ onSuccess }: SignUpScreenProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState<SignUpFormErrors>({});
  // two steps: personal details, then the department within the matched institution
  const [step, setStep] = useState<"details" | "department">("details");
  const [lookup, setLookup] = useState<InstitutionLookupResponse | null>(null);
  const [departmentId, setDepartmentId] = useState<string | null>(null);

  const { mutate: performSignUp, isPending } = useSignUp();

  // one place for the sign-up callbacks: it is submitted from both steps
  const submitSignUp = (payload: SignUpPayload) => {
    performSignUp(payload, {
      onSuccess: () => {
        onSuccess?.({
          fullName,
          email,
          password,
          confirmPassword,
          acceptTerms,
        });
      },
      onError: (error) => {
        const msg =
          error.message || "Unable to create account. Please try again.";
        if (msg.toLowerCase().includes("already exists")) {
          setStep("details");
          setErrors({
            general: msg,
            email: "Email is already registered",
          });
        } else {
          setErrors({ general: msg });
        }
      },
    });
  };

  const clearFieldError = (field: keyof SignUpFormErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const { mutate: performLookup, isPending: isLookingUp } =
    useInstitutionLookup();

  // Step 1: validate details, then find the institution and its departments
  const handleContinue = () => {
    setErrors({});

    const result = signUpSchema.safeParse({
      fullName,
      email,
      password,
      confirmPassword,
      acceptTerms,
    });

    if (!result.success) {
      const fieldErrors: SignUpFormErrors = {};
      for (const issue of result.error.issues) {
        const fieldName = issue.path[0] as keyof SignUpFormErrors;
        if (fieldName && !fieldErrors[fieldName]) {
          fieldErrors[fieldName] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    const details = result.data;
    performLookup(details.email, {
      onSuccess: (data) => {
        // institutions without departments yet do not block registration
        if (data.departments.length === 0) {
          submitSignUp(details);
          return;
        }

        // keep the earlier pick only if it belongs to this institution
        if (!data.departments.some((d) => d.id === departmentId)) {
          setDepartmentId(null);
        }
        setLookup(data);
        setStep("department");
      },
      onError: (error) => {
        setErrors({
          general: error.message,
          email: "No institution found for this email",
        });
      },
    });
  };

  // Step 2: create the account in the selected department
  const handleCreateAccount = () => {
    setErrors({});

    if (!departmentId) {
      setErrors({ departmentId: "Please select your department" });
      return;
    }

    submitSignUp({
      fullName,
      email,
      password,
      confirmPassword,
      acceptTerms,
      departmentId,
    });
  };

  const isBusy = isPending || isLookingUp;
  const onDepartmentStep = step === "department" && lookup !== null;

  const backFromDetails = router.canGoBack() ? router.back : undefined;
  const backToDetails = () => {
    setErrors({});
    setStep("details");
  };

  const buttonLabel = isLookingUp
    ? "Finding your institution..."
    : isPending
      ? "Creating account..."
      : onDepartmentStep
        ? "Create account"
        : "Continue";

  return (
    <AuthShell
      footer={
        <>
          <Button
            size="pill"
            onPress={onDepartmentStep ? handleCreateAccount : handleContinue}
            disabled={isBusy || (onDepartmentStep && !departmentId)}
            className="w-full flex-row gap-2"
          >
            <Text className="font-semibold text-base">{buttonLabel}</Text>
            {!isBusy ? (
              <ArrowRight size={16} className="text-primary-foreground" />
            ) : null}
          </Button>
          <AuthFooterLink
            prompt="Already have an account?"
            action="Sign in"
            onPress={() => router.replace("/(auth)/sign-in")}
          />
        </>
      }
    >
      {onDepartmentStep ? (
        <>
          <AuthHeader
            eyebrow="STEP 2 OF 2"
            title="Pick your department."
            subtitle="You'll receive memos sent to this department."
            onBack={isBusy ? undefined : backToDetails}
          />

          <View className="gap-5">
            <FormAlert message={errors.general} />

            {/* the institution matched from the email domain */}
            <View className="flex-row items-center gap-3 p-4 rounded-2xl bg-secondary/60">
              <View className="h-10 w-10 rounded-xl bg-background items-center justify-center">
                <Building size={18} className="text-foreground" />
              </View>
              <View className="flex-1">
                <Text className="text-xs text-muted-foreground">Joining</Text>
                <Text className="text-sm font-semibold text-foreground">
                  {lookup.institution.name}
                </Text>
              </View>
            </View>

            <DepartmentPicker
              departments={lookup.departments}
              selectedId={departmentId}
              onSelect={(id) => {
                setDepartmentId(id);
                clearFieldError("departmentId");
              }}
              error={errors.departmentId}
            />
          </View>
        </>
      ) : (
        <>
          <AuthHeader
            eyebrow="STEP 1 OF 2"
            title="Create your account."
            subtitle="Use the email your institution gave you. We'll match you to it automatically."
            onBack={backFromDetails}
          />

          <View className="gap-5">
            <FormAlert message={errors.general} />

            <FormField
              label="Full name"
              icon={User}
              placeholder="Jane Doe"
              value={fullName}
              onChangeText={(val) => {
                setFullName(val);
                clearFieldError("fullName");
              }}
              autoCapitalize="words"
              autoComplete="name"
              autoCorrect={false}
              error={errors.fullName}
            />

            <FormField
              label="Institutional email"
              icon={Mail}
              placeholder="name@institution.org"
              value={email}
              onChangeText={(val) => {
                setEmail(val);
                clearFieldError("email");
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              autoCorrect={false}
              error={errors.email}
            />

            <FormField
              label="Password"
              icon={Lock}
              secure
              placeholder="At least 8 characters"
              value={password}
              onChangeText={(val) => {
                setPassword(val);
                clearFieldError("password");
              }}
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              autoCorrect={false}
              error={errors.password}
            />

            <FormField
              label="Confirm password"
              icon={Lock}
              secure
              placeholder="Type it again"
              value={confirmPassword}
              onChangeText={(val) => {
                setConfirmPassword(val);
                clearFieldError("confirmPassword");
              }}
              autoCapitalize="none"
              autoComplete="new-password"
              autoCorrect={false}
              returnKeyType="go"
              onSubmitEditing={handleContinue}
              error={errors.confirmPassword}
            />

            <CheckboxRow
              checked={acceptTerms}
              onToggle={() => {
                setAcceptTerms((prev) => !prev);
                clearFieldError("acceptTerms");
              }}
              error={errors.acceptTerms}
            >
              I accept the{" "}
              <Text className="text-sm font-medium text-foreground underline">
                terms of service
              </Text>{" "}
              and{" "}
              <Text className="text-sm font-medium text-foreground underline">
                privacy policy
              </Text>
            </CheckboxRow>
          </View>
        </>
      )}
    </AuthShell>
  );
}
