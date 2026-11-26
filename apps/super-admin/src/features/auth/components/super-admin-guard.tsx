"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "../hooks/use-auth";
import { useAuthStore } from "@/lib/stores/auth-store";

/**
 * Blocks the console until an authenticated platform super admin is confirmed.
 * Redirects to /login when signed out, and to /unauthorized when the account
 * lacks the super_admin platform role.
 */
export function SuperAdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: user, isLoading } = useCurrentUser();

  React.useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || !user) {
        router.replace("/login");
      } else if (user.platformRole !== "super_admin") {
        router.replace("/unauthorized");
      }
    }
  }, [user, isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated || user?.platformRole !== "super_admin") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground animate-pulse">
          Loading dashboard...
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
