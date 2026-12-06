"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ResetPasswordForm } from "../components/reset-password-form";

export function ResetPasswordScreen() {
  const email = useSearchParams().get("email");

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 bg-background text-foreground">
      <div className="w-full max-w-md flex flex-col items-center space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Reset Password
          </h1>
          <p className="text-sm text-muted-foreground">
            You&apos;ll be signed out on all your devices
          </p>
        </div>

        {email ? (
          <ResetPasswordForm email={email} />
        ) : (
          <p className="text-sm text-muted-foreground text-center">
            This link is missing an email.{" "}
            <Link
              href="/forgot-password"
              className="text-foreground underline underline-offset-4"
            >
              Request a new code
            </Link>
          </p>
        )}

        <p className="text-xs text-muted-foreground text-center">
          <Link
            href="/login"
            className="text-foreground underline underline-offset-4 hover:text-primary transition-colors"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
