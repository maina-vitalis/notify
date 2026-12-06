"use client";

import Link from "next/link";
import { ForgotPasswordForm } from "../components/forgot-password-form";

export function ForgotPasswordScreen() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 bg-background text-foreground">
      <div className="w-full max-w-md flex flex-col items-center space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Forgot password?
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter your administrator email to get a reset code
          </p>
        </div>

        <ForgotPasswordForm />

        <p className="text-xs text-muted-foreground text-center">
          Remembered it?{" "}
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
