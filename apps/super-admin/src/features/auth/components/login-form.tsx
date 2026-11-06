"use client";

import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
} from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { loginSchema, type LoginSchemaType } from "../schemas/login.schema";
import { signInSuperAdmin } from "../api/auth.api";
import { useRouter } from "next/navigation";

interface LoginFormProps {
  isLoading?: boolean;
  errorMessage?: string | null;
  onForgotPassword?: () => void;
}

export function LoginForm({
  isLoading = false,
  errorMessage = null,
  onForgotPassword,
}: LoginFormProps) {
  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const handleFormSubmit = async (values: LoginSchemaType) => {
    setServerError(null);
    try {
      await signInSuperAdmin(values);
      router.push("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Authentication failed.";
      setServerError(message);
    }
  };

  const activeLoading = isLoading || isSubmitting;
  const activeError = errorMessage || serverError;

  return (
    <Card className="w-full max-w-md border-border/80 shadow-sm bg-card">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="text-xl font-bold">Account Credentials</CardTitle>
        <CardDescription>
          Enter your email address and secure password
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <CardContent className="space-y-4">
          {activeError ? (
            <Alert variant="destructive">
              <AlertDescription className="text-sm">
                {activeError}
              </AlertDescription>
            </Alert>
          ) : null}

          <FieldGroup>
            {/* Email Address */}
            <Field data-invalid={!!errors.email}>
              <FieldLabel htmlFor="email" className="text-sm font-semibold">
                Email Address
              </FieldLabel>
              <Input
                id="email"
                type="email"
                placeholder="name@institution.org"
                disabled={activeLoading}
                autoComplete="email"
                autoFocus
                className="h-10"
                aria-invalid={!!errors.email}
                {...register("email")}
              />
              <FieldError>{errors.email?.message}</FieldError>
            </Field>

            {/* Password */}
            <Field data-invalid={!!errors.password}>
              <div className="flex items-center justify-between">
                <FieldLabel
                  htmlFor="password"
                  className="text-sm font-semibold"
                >
                  Password
                </FieldLabel>
                {onForgotPassword ? (
                  <button
                    type="button"
                    onClick={onForgotPassword}
                    className="text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
                  >
                    Forgot password?
                  </button>
                ) : null}
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  disabled={activeLoading}
                  autoComplete="current-password"
                  className="h-10 pr-10"
                  aria-invalid={!!errors.password}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <FieldError>{errors.password?.message}</FieldError>
            </Field>

            {/* Remember Device Toggle */}
            <Field orientation="horizontal" className="items-center">
              <Controller
                control={control}
                name="rememberMe"
                render={({ field }) => (
                  <Checkbox
                    id="remember"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={activeLoading}
                  />
                )}
              />
              <FieldLabel
                htmlFor="remember"
                className="text-sm font-medium text-muted-foreground cursor-pointer select-none leading-none"
              >
                Remember this device
              </FieldLabel>
            </Field>
          </FieldGroup>
        </CardContent>

        <CardFooter className="border-t-0 bg-transparent pt-2">
          <Button
            type="submit"
            disabled={activeLoading}
            className="w-full h-10 font-semibold text-sm"
          >
            {activeLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing In...</span>
              </span>
            ) : (
              "Sign In"
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
