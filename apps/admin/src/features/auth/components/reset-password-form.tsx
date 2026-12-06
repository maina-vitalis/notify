"use client";

import * as React from "react";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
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
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
} from "@/components/ui/field";
import { Button, buttonVariants } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  resetPasswordSchema,
  type ResetPasswordSchemaType,
} from "../schemas/password-reset.schema";
import { useForgotPassword, useResetPassword } from "../hooks/use-auth";

const RESEND_COOLDOWN_SECONDS = 60;

interface ResetPasswordFormProps {
  email: string;
}

export function ResetPasswordForm({ email }: ResetPasswordFormProps) {
  const [showPassword, setShowPassword] = React.useState(false);
  const [cooldown, setCooldown] = React.useState(RESEND_COOLDOWN_SECONDS);
  const [notice, setNotice] = React.useState<string | null>(null);

  const reset = useResetPassword();
  const resend = useForgotPassword();

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ResetPasswordSchemaType>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { code: "", newPassword: "", confirmPassword: "" },
  });

  // resend countdown: a code was just sent, so "Resend" starts disabled
  React.useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const onSubmit = (values: ResetPasswordSchemaType) => {
    setNotice(null);
    reset.mutate({ email, code: values.code, newPassword: values.newPassword });
  };

  const handleResend = () => {
    if (cooldown > 0 || resend.isPending) return;
    reset.reset(); // clear the previous "wrong code" error
    resend.mutate(email, {
      onSuccess: () => {
        setValue("code", "");
        setCooldown(RESEND_COOLDOWN_SECONDS);
        setNotice("A new code is on its way. The old one no longer works.");
      },
    });
  };

  if (reset.isSuccess) {
    return (
      <Card className="w-full max-w-md border-border/80 shadow-sm bg-card">
        <CardHeader className="space-y-3 pb-4 items-center text-center">
          <CheckCircle2 className="h-10 w-10 text-primary" />
          <CardTitle className="text-xl font-bold">Password updated</CardTitle>
          <CardDescription>
            You&apos;ve been signed out everywhere. Sign in with your new
            password.
          </CardDescription>
        </CardHeader>
        <CardFooter className="border-t-0 bg-transparent">
          <Link
            href="/login"
            className={buttonVariants({
              className: "w-full h-10 font-semibold",
            })}
          >
            Sign in
          </Link>
        </CardFooter>
      </Card>
    );
  }

  const error = reset.error ?? resend.error;
  const isPending = reset.isPending;

  return (
    <Card className="w-full max-w-md border-border/80 shadow-sm bg-card">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="text-xl font-bold">
          Choose a new password
        </CardTitle>
        <CardDescription>
          Enter the code sent to{" "}
          <span className="font-medium text-foreground">{email}</span>
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          {error ? (
            <Alert variant="destructive">
              <AlertDescription className="text-sm">
                {error.message.toLowerCase().includes("reset code")
                  ? "This code is wrong or has expired. Request a new one."
                  : error.message}
              </AlertDescription>
            </Alert>
          ) : null}

          {notice ? (
            <Alert>
              <AlertDescription className="text-sm">{notice}</AlertDescription>
            </Alert>
          ) : null}

          <FieldGroup>
            {/* Code */}
            <Field data-invalid={!!errors.code}>
              <div className="flex items-center justify-between">
                <FieldLabel className="text-sm font-semibold">
                  Reset code
                </FieldLabel>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={cooldown > 0 || resend.isPending}
                  className="text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline disabled:no-underline disabled:cursor-not-allowed"
                >
                  {cooldown > 0
                    ? `Resend in ${cooldown}s`
                    : resend.isPending
                      ? "Sending..."
                      : "Resend code"}
                </button>
              </div>
              <Controller
                control={control}
                name="code"
                render={({ field }) => (
                  <InputOTP
                    maxLength={6}
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isPending}
                    autoFocus
                  >
                    <InputOTPGroup className="mx-auto">
                      {Array.from({ length: 6 }, (_, i) => (
                        <InputOTPSlot
                          key={i}
                          index={i}
                          aria-invalid={!!errors.code}
                        />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                )}
              />
              <FieldError>{errors.code?.message}</FieldError>
            </Field>

            {/* New password */}
            <Field data-invalid={!!errors.newPassword}>
              <FieldLabel
                htmlFor="newPassword"
                className="text-sm font-semibold"
              >
                New password
              </FieldLabel>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  disabled={isPending}
                  autoComplete="new-password"
                  className="h-10 pr-10"
                  aria-invalid={!!errors.newPassword}
                  {...register("newPassword")}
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
              <FieldError>{errors.newPassword?.message}</FieldError>
            </Field>

            {/* Confirm */}
            <Field data-invalid={!!errors.confirmPassword}>
              <FieldLabel
                htmlFor="confirmPassword"
                className="text-sm font-semibold"
              >
                Confirm new password
              </FieldLabel>
              <Input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Type it again"
                disabled={isPending}
                autoComplete="new-password"
                className="h-10"
                aria-invalid={!!errors.confirmPassword}
                {...register("confirmPassword")}
              />
              <FieldError>{errors.confirmPassword?.message}</FieldError>
            </Field>
          </FieldGroup>
        </CardContent>

        <CardFooter className="border-t-0 bg-transparent pt-2">
          <Button
            type="submit"
            disabled={isPending}
            className="w-full h-10 font-semibold text-sm"
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Resetting...</span>
              </span>
            ) : (
              "Reset password"
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
