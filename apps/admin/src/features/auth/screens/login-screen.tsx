"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LoginForm } from "../components/login-form";
import { useAdminAuthStore } from "@/lib/stores/auth-store";

export function LoginScreen() {
  const router = useRouter();
  const { isAuthenticated, user } = useAdminAuthStore();

  React.useEffect(() => {
    if (isAuthenticated && user) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, user, router]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 bg-background text-foreground">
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
        <LoginForm />

        {/* Quiet Footer */}
        <p className="text-xs text-muted-foreground text-center">
          Invited to join an institution? Use the activation link sent to your
          email.
        </p>
      </div>
    </div>
  );
}
