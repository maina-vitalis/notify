"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAdminAuthStore } from "@/lib/stores/auth-store";
import { useCurrentUser } from "../hooks/use-auth";

const emptySubscribe = () => () => {};

function useMounted() {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

/**
 * Blocks the dashboard until an authenticated institution admin is confirmed.
 * Shows a loading state while the session hydrates, then redirects to
 * /login when the visitor is signed out or lacks the admin role.
 */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const mounted = useMounted();

  const hasHydrated = useAdminAuthStore((s) => s._hasHydrated);
  const isAuthenticated = useAdminAuthStore((s) => s.isAuthenticated);
  const authUser = useAdminAuthStore((s) => s.user);
  const authMember = useAdminAuthStore((s) => s.member);
  const authInstitution = useAdminAuthStore((s) => s.institution);

  const { data: profileData, isLoading, isError } = useCurrentUser();

  const user = profileData?.user ?? authUser;
  const member = profileData?.member ?? authMember;
  const institution = profileData?.institution ?? authInstitution;

  const isReady = mounted && hasHydrated;
  const hasAdminAccess =
    isAuthenticated &&
    Boolean(user) &&
    Boolean(institution) &&
    member?.role === "admin";

  React.useEffect(() => {
    if (!isReady || isLoading) return;

    if (isError || !hasAdminAccess) {
      router.replace("/login");
    }
  }, [isReady, isLoading, isError, hasAdminAccess, router]);

  if (!isReady || isLoading || !hasAdminAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/20">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm font-medium text-muted-foreground">
            Loading institution portal...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
