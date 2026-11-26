"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, ShieldCheck } from "lucide-react";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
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
import { AppSidebar } from "./app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAdminAuthStore } from "@/lib/stores/auth-store";
import { useAdminLogout, useCurrentUser } from "@/features/auth";

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/members": "Members",
  "/dashboard/departments": "Departments",
  "/dashboard/memos": "Memos",
};

/**
 * Dashboard chrome: sidebar, breadcrumb header with institution context,
 * and the padded main content area.
 */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const logout = useAdminLogout();

  const authMember = useAdminAuthStore((s) => s.member);
  const authInstitution = useAdminAuthStore((s) => s.institution);

  const { data: profileData } = useCurrentUser();

  const member = profileData?.member ?? authMember;
  const institution = profileData?.institution ?? authInstitution;

  const currentTitle = pageTitles[pathname] || "Dashboard";

  return (
    <SidebarProvider defaultOpen>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b bg-background px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink>
                    <Link href="/dashboard">
                      {institution?.name || "Institution Admin"}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>{currentTitle}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />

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

        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-slate-50/50 dark:bg-zinc-950">
          <div className="max-w-7xl mx-auto w-full">{children}</div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
