"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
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
import { Button, buttonVariants } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  acceptInviteSchema,
  type AcceptInviteSchemaType,
} from "../schemas/accept-invite.schema";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  useAcceptInvitation,
  useInvitationDetails,
} from "@/features/hooks/use-auth";

interface AcceptInviteFormProps {
  token: string | null;
}

export function AcceptInviteForm({ token }: AcceptInviteFormProps) {
  const router = useRouter();

  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const {
    mutate: acceptInvitation,
    isPending: acceptIspending,
    error: acceptError,
  } = useAcceptInvitation();

  const {
    data: inviteData,
    isPending: getInvitePending,
    error: getInviteError,
  } = useInvitationDetails(token);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AcceptInviteSchemaType>({
    resolver: zodResolver(acceptInviteSchema),
    defaultValues: {
      token: token || "",
      name: "",
      password: "",
      confirmPassword: "",
    },
  });

  const handleFormSubmit = async ({
    name,
    password,
    token,
  }: AcceptInviteSchemaType) => {
    acceptInvitation({ name, password, token });
  };

  // Missing token state
  if (!token) {
    return (
      <Card className="w-full max-w-md border-border/80 shadow-sm bg-card">
        <CardHeader className="space-y-1">
          <CardTitle className="text-xl font-bold flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            Invalid Invitation Link
          </CardTitle>
          <CardDescription>
            The invitation link is missing an activation token.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Please make sure you clicked the full link sent to your email
            address, or ask your organization administrator to resend the
            invitation.
          </p>
        </CardContent>
        <CardFooter className="pt-2">
          <Link
            href="/login"
            className={buttonVariants({
              variant: "outline",
              className: "w-full",
            })}
          >
            Return to Sign In
          </Link>
        </CardFooter>
      </Card>
    );
  }

  // Loading state
  if (getInvitePending) {
    return (
      <Card className="w-full max-w-md border-border/80 shadow-sm bg-card">
        <CardContent className="py-12 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Verifying invitation credentials...
          </p>
        </CardContent>
      </Card>
    );
  }

  // Expired / Invalid invitation error
  if (getInviteError) {
    return (
      <Card className="w-full max-w-md border-border/80 shadow-sm bg-card">
        <CardHeader className="space-y-1">
          <CardTitle className="text-xl font-bold flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            Invitation Unavailable
          </CardTitle>
          <CardDescription>
            Unable to activate administrative access with this token.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertDescription className="text-sm">
              {getInviteError.message}
            </AlertDescription>
          </Alert>
        </CardContent>
        <CardFooter className="pt-2">
          <Link
            href="/login"
            className={buttonVariants({
              variant: "outline",
              className: "w-full",
            })}
          >
            Go to Sign In
          </Link>
        </CardFooter>
      </Card>
    );
  }

  // Success state
  // if (isSuccess) {
  //   return (
  //     <Card className="w-full max-w-md border-border/80 shadow-sm bg-card">
  //       <CardContent className="py-10 flex flex-col items-center justify-center space-y-3 text-center">
  //         <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
  //           <CheckCircle2 className="h-6 w-6" />
  //         </div>
  //         <div className="space-y-1">
  //           <h2 className="text-lg font-bold">Account Activated</h2>
  //           <p className="text-sm text-muted-foreground">
  //             Your administrative credentials have been configured. Redirecting
  //             to your dashboard...
  //           </p>
  //         </div>
  //       </CardContent>
  //     </Card>
  //   );
  // }

  return (
    <Card className="w-full max-w-md border-border/80 shadow-sm bg-card">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="text-xl font-bold">Accept Invitation</CardTitle>
        <CardDescription>
          Set up your administrator profile and secure password
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <CardContent className="space-y-4">
          {inviteData?.email ? (
            <div className="p-3 rounded-lg bg-muted/50 border border-border/60 text-xs space-y-1">
              <span className="text-muted-foreground">Invited Email:</span>
              <p className="font-semibold text-foreground text-sm truncate">
                {inviteData.email}
              </p>
            </div>
          ) : null}

          {acceptError ? (
            <Alert variant="destructive">
              <AlertDescription className="text-sm">
                {acceptError.message}
              </AlertDescription>
            </Alert>
          ) : null}

          <FieldGroup>
            {/* Full Name */}
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="name" className="text-sm font-semibold">
                Full Name
              </FieldLabel>
              <Input
                id="name"
                type="text"
                placeholder="Dr. Jane Doe"
                disabled={isSubmitting}
                autoComplete="name"
                autoFocus
                className="h-10"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              <FieldError>{errors.name?.message}</FieldError>
            </Field>

            {/* Password */}
            <Field data-invalid={!!errors.password}>
              <FieldLabel htmlFor="password" className="text-sm font-semibold">
                Create Password
              </FieldLabel>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  disabled={isSubmitting}
                  autoComplete="new-password"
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

            {/* Confirm Password */}
            <Field data-invalid={!!errors.confirmPassword}>
              <FieldLabel
                htmlFor="confirmPassword"
                className="text-sm font-semibold"
              >
                Confirm Password
              </FieldLabel>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  disabled={isSubmitting}
                  autoComplete="new-password"
                  className="h-10 pr-10"
                  aria-invalid={!!errors.confirmPassword}
                  {...register("confirmPassword")}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <FieldError>{errors.confirmPassword?.message}</FieldError>
            </Field>
          </FieldGroup>
        </CardContent>

        <CardFooter className="border-t-0 bg-transparent pt-2">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 font-semibold text-sm"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Activating Account...</span>
              </span>
            ) : (
              "Complete Setup & Sign In"
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
