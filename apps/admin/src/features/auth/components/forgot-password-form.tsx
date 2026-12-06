"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  forgotPasswordSchema,
  type ForgotPasswordSchemaType,
} from "../schemas/password-reset.schema";
import { useForgotPassword } from "../hooks/use-auth";

export function ForgotPasswordForm() {
  const router = useRouter();
  const { mutate: requestCode, isPending, error } = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordSchemaType>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = (values: ForgotPasswordSchemaType) => {
    const email = values.email.toLowerCase();
    requestCode(email, {
      onSuccess: () => {
        router.push(`/reset-password?email=${encodeURIComponent(email)}`);
      },
    });
  };

  return (
    <Card className="w-full max-w-md border-border/80 shadow-sm bg-card">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="text-xl font-bold">Reset your password</CardTitle>
        <CardDescription>
          We&apos;ll email you a 6-digit code. It expires in 10 minutes.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          {error ? (
            <Alert variant="destructive">
              <AlertDescription className="text-sm">
                {error.message}
              </AlertDescription>
            </Alert>
          ) : null}

          <FieldGroup>
            <Field data-invalid={!!errors.email}>
              <FieldLabel htmlFor="email" className="text-sm font-semibold">
                Email Address
              </FieldLabel>
              <Input
                id="email"
                type="email"
                placeholder="admin@institution.edu"
                disabled={isPending}
                autoComplete="email"
                autoFocus
                className="h-10"
                aria-invalid={!!errors.email}
                {...register("email")}
              />
              <FieldError>{errors.email?.message}</FieldError>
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
                <span>Sending code...</span>
              </span>
            ) : (
              "Send reset code"
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
