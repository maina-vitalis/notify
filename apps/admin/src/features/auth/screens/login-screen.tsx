"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LoginForm } from "../components/login-form";
import { useAdminAuthStore } from "@/lib/stores/auth-store";
import { ThemeToggle } from "@/components/theme-toggle";

export function LoginScreen() {
  const router = useRouter();
  const { isAuthenticated, user } = useAdminAuthStore();

  React.useEffect(() => {
    if (isAuthenticated && user) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, user, router]);

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 bg-background text-foreground">
      {/* Theme toggle */}
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md flex flex-col items-center space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Institution Portal
          </h1>
          <p className="text-sm text-muted-foreground">
            Sign in with your administrative credentials to manage your
            institution
          </p>
        </div>

        {/* Login Card */}
        <LoginForm onForgotPassword={() => router.push("/forgot-password")} />

        {/* Quiet Footer */}
        <p className="text-xs text-muted-foreground text-center">
          Invited to join an institution? Use the activation link sent to your
          email.
        </p>
      </div>
    </div>
  );
}
