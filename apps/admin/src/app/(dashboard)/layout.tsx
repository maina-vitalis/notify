"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAdminAuthStore } from "@/lib/stores/auth-store";
import { useAdminLogout, useCurrentUser } from "@/features/hooks/use-auth";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LogOut, ShieldCheck } from "lucide-react";

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
};

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = React.useState(false);

  const isAuthenticated = useAdminAuthStore((s) => s.isAuthenticated);
  const authUser = useAdminAuthStore((s) => s.user);
  const authMember = useAdminAuthStore((s) => s.member);
  const authInstitution = useAdminAuthStore((s) => s.institution);

  const { data: profileData, isLoading } = useCurrentUser();
  const logout = useAdminLogout();

  const user = profileData?.user || authUser;
  const member = profileData?.member || authMember;
  const institution = profileData?.institution || authInstitution;

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (mounted && !isLoading) {
      if (!isAuthenticated || !user) {
        router.replace("/login");
      }
    }
  }, [mounted, isLoading, isAuthenticated, user, router]);

  if (!mounted || isLoading || !isAuthenticated) {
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

  const currentTitle = pageTitles[pathname] || "Dashboard";

  return (
    <SidebarProvider defaultOpen>
      <AppSidebar />
      <SidebarInset>
        {/* Top Navbar Header */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b bg-background px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="/dashboard">
                    {institution?.name || "Institution Admin"}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>{currentTitle}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-3">
            {institution?.code && (
              <Badge
                variant="outline"
                className="hidden sm:inline-flex uppercase font-mono text-xs"
              >
                {institution.code}
              </Badge>
            )}

            <Badge
              variant="secondary"
              className="hidden sm:inline-flex gap-1 capitalize text-xs"
            >
              <ShieldCheck className="size-3 text-primary" />
              {member?.role || "Admin"}
            </Badge>

            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="text-muted-foreground hover:text-destructive gap-1.5 h-8 px-2.5"
              title="Sign out"
            >
              <LogOut className="size-4" />
              <span className="hidden sm:inline text-xs font-medium">
                Sign Out
              </span>
            </Button>
          </div>
        </header>

        {/* Dashboard Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-slate-50/50 dark:bg-zinc-950">
          <div className="max-w-7xl mx-auto w-full">{children}</div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
