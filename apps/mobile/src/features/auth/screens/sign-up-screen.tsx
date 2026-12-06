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
import {
  ArrowLeft,
  Building,
  Check,
  Eye,
  EyeOff,
  Mail,
  Shield,
  User,
} from "@/components/icons";
import { signUpSchema } from "../schemas";
import { useInstitutionLookup, useSignUp } from "../hooks";
import { DepartmentPicker } from "../components/department-picker";
import type {
  InstitutionLookupResponse,
  SignUpFormData,
  SignUpFormErrors,
  SignUpPayload,
} from "../types";
import { router } from "expo-router";

interface SignUpScreenProps {
  onSuccess?: (data: SignUpFormData) => void;
}

export function SignUpScreen({ onSuccess }: SignUpScreenProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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
          showsVerticalScrollIndicator={false}
          className="px-5"
        >
          <View className="flex-1 justify-center max-w-md w-full mx-auto py-6">
            {/* Header */}
            <View className="items-center mb-8">
              <Text className="text-foreground text-3xl font-bold tracking-tight text-center">
                Create account
              </Text>
              <Text className="text-muted-foreground text-sm text-center mt-1.5 px-4 leading-relaxed">
                {step === "details"
                  ? "Join using your institutional email to set up your workspace and memos"
                  : "Step 2 of 2 · Choose the department you belong to"}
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

            {/* Department Step */}
            {step === "department" && lookup ? (
              <Card className="border border-border/80 shadow-sm bg-card p-2 sm:p-4">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xl">Your Department</CardTitle>
                  <CardDescription>
                    You will receive memos sent to this department
                  </CardDescription>
                </CardHeader>

                <CardContent className="gap-4">
                  {/* Matched institution */}
                  <View className="flex-row items-center gap-3 p-3 rounded-2xl bg-secondary/60 border border-border/60">
                    <Building size={18} className="text-muted-foreground" />
                    <View className="flex-1">
                      <Text className="text-muted-foreground text-xs">
                        Joining
                      </Text>
                      <Text className="text-foreground text-sm font-semibold">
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

                  <Button
                    size="pill"
                    variant="default"
                    onPress={handleCreateAccount}
                    disabled={isBusy || !departmentId}
                    className="w-full mt-2"
                  >
                    <Text className="text-primary-foreground font-semibold text-base">
                      {isPending ? "Creating account..." : "Create Account"}
                    </Text>
                  </Button>

                  <Pressable
                    onPress={() => {
                      setErrors({});
                      setStep("details");
                    }}
                    disabled={isBusy}
                    hitSlop={8}
                    role="button"
                    className="flex-row items-center justify-center gap-1.5 py-1"
                  >
                    <ArrowLeft size={14} className="text-muted-foreground" />
                    <Text className="text-muted-foreground text-sm font-medium">
                      Back to details
                    </Text>
                  </Pressable>
                </CardContent>
              </Card>
            ) : (
              <Card className="border border-border/80 shadow-sm bg-card p-2 sm:p-4">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xl">Personal Details</CardTitle>
                  <CardDescription>
                    Provide your full name and institutional email
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-5 gap-4">
                  {/* Full Name Field */}
                  <View className="gap-2">
                    <Label className="text-foreground font-semibold text-sm">
                      Full Name
                    </Label>
                    <View className="relative justify-center">
                      <Input
                        placeholder="Jane Doe"
                        value={fullName}
                        onChangeText={(val) => {
                          setFullName(val);
                          clearFieldError("fullName");
                        }}
                        autoCapitalize="words"
                        autoCorrect={false}
                        className={
                          errors.fullName
                            ? "border-destructive focus-visible:border-destructive"
                            : "pl-11"
                        }
                      />
                      <View className="absolute left-4 pointer-events-none">
                        <User size={16} className="text-muted-foreground" />
                      </View>
                    </View>
                    {errors.fullName ? (
                      <Text className="text-destructive text-xs font-medium mt-0.5 ml-1">
                        {errors.fullName}
                      </Text>
                    ) : null}
                  </View>

                  {/* Email Field */}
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
                          clearFieldError("email");
                        }}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        autoComplete="email"
                        autoCorrect={false}
                        className={
                          errors.email
                            ? "border-destructive focus-visible:border-destructive"
                            : "pl-11"
                        }
                      />
                      <View className="absolute left-4 pointer-events-none">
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
                    <Label className="text-foreground font-semibold text-sm">
                      Password
                    </Label>
                    <View className="relative justify-center">
                      <Input
                        placeholder="Min. 8 characters"
                        value={password}
                        onChangeText={(val) => {
                          setPassword(val);
                          clearFieldError("password");
                        }}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        className={
                          errors.password
                            ? "border-destructive focus-visible:border-destructive"
                            : "pl-11"
                        }
                      />
                      <View className="absolute left-4 pointer-events-none">
                        <Shield size={16} className="text-muted-foreground" />
                      </View>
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

                  {/* Confirm Password Field */}
                  <View className="gap-2">
                    <Label className="text-foreground font-semibold text-sm">
                      Confirm Password
                    </Label>
                    <View className="relative justify-center">
                      <Input
                        placeholder="Re-enter your password"
                        value={confirmPassword}
                        onChangeText={(val) => {
                          setConfirmPassword(val);
                          clearFieldError("confirmPassword");
                        }}
                        secureTextEntry={!showConfirmPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        className={
                          errors.confirmPassword
                            ? "border-destructive focus-visible:border-destructive"
                            : "pl-11"
                        }
                      />
                      <View className="absolute left-4 pointer-events-none">
                        <Shield size={16} className="text-muted-foreground" />
                      </View>
                      <Pressable
                        onPress={() => setShowConfirmPassword((prev) => !prev)}
                        hitSlop={10}
                        className="absolute right-4 p-1"
                        role="button"
                        accessibilityLabel={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} className="text-muted-foreground" />
                        ) : (
                          <Eye size={18} className="text-muted-foreground" />
                        )}
                      </Pressable>
                    </View>
                    {errors.confirmPassword ? (
                      <Text className="text-destructive text-xs font-medium mt-0.5 ml-1">
                        {errors.confirmPassword}
                      </Text>
                    ) : null}
                  </View>

                  {/* Terms Checkbox */}
                  <Pressable
                    onPress={() => {
                      setAcceptTerms((prev) => !prev);
                      clearFieldError("acceptTerms");
                    }}
                    className="flex-row items-start gap-3 py-1"
                    role="checkbox"
                    accessibilityState={{ checked: acceptTerms }}
                  >
                    <View
                      className={`mt-0.5 h-5 w-5 rounded-md border items-center justify-center ${
                        acceptTerms
                          ? "bg-primary border-primary"
                          : "border-border bg-card"
                      }`}
                    >
                      {acceptTerms ? (
                        <Check
                          size={12}
                          className="text-primary-foreground"
                          strokeWidth={3}
                        />
                      ) : null}
                    </View>
                    <Text className="text-foreground text-sm font-medium select-none flex-1 leading-relaxed">
                      I accept the{" "}
                      <Text className="underline underline-offset-2">
                        terms of service
                      </Text>{" "}
                      and{" "}
                      <Text className="underline underline-offset-2">
                        privacy policy
                      </Text>
                    </Text>
                  </Pressable>
                  {errors.acceptTerms ? (
                    <Text className="text-destructive text-xs font-medium ml-1 -mt-2">
                      {errors.acceptTerms}
                    </Text>
                  ) : null}

                  {/* Continue Button */}
                  <Button
                    size="pill"
                    variant="default"
                    onPress={handleContinue}
                    disabled={isBusy}
                    className="w-full mt-2"
                  >
                    <Text className="text-primary-foreground font-semibold text-base">
                      {isLookingUp
                        ? "Finding your institution..."
                        : isPending
                          ? "Creating account..."
                          : "Continue"}
                    </Text>
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Footer */}
            <View className="mt-8 items-center gap-2">
              <Text className="text-muted-foreground text-xs text-center">
                Already have an account?
              </Text>
              <Pressable
                hitSlop={8}
                onPress={() => router.push("/(auth)/sign-in")}
                role="button"
              >
                <Text className="text-primary font-semibold text-sm">
                  Sign in instead
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
