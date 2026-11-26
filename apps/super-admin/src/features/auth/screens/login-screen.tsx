"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { authClient } from "../lib/auth-client";
import { LoginForm } from "@/features/auth";
import { ThemeToggle } from "@/components/theme-toggle";

export function LoginScreen() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  React.useEffect(() => {
    if (!isPending && session?.user) {
      router.replace("/dashboard");
    }
  }, [session, isPending, router]);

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
            Welcome back
          </h1>
          <p className="text-sm text-muted-foreground">
            Sign in using your administrative email to access the console
          </p>
        </div>

        {/* Login Card */}
        <LoginForm />

        {/* Quiet Footer */}
        <p className="text-xs text-muted-foreground text-center">
          Need access? Contact your system administrator.
        </p>
      </div>
    </div>
  );
}
