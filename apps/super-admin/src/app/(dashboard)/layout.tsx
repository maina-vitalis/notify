"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { isSuperAdmin } from "@/features/auth";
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

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/invitations": "Invitations",
  "/institutions": "Institutions",
  "/institutions/provision": "Provision Institution",
  "/users": "Administrators",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();

  React.useEffect(() => {
    if (!isPending) {
      if (!session?.user) {
        router.replace("/login");
      } else if (!isSuperAdmin(session.user.role)) {
        router.replace("/login?error=unauthorized");
      }
    }
  }, [session, isPending, router]);

  const currentTitle =
    pageTitles[pathname] ||
    (pathname.startsWith("/invitations")
      ? "Invitations"
      : pathname.startsWith("/institutions")
        ? "Institutions"
        : "Console");

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-card/60 px-4 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink render={<Link href="/dashboard" />}>
                    Super Admin
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{currentTitle}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        <main className="flex-1 p-6">
          {isPending ? (
            <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
              Verifying administrative credentials...
            </div>
          ) : !session?.user || !isSuperAdmin(session.user.role) ? (
            <div className="flex h-32 items-center justify-center text-sm font-medium text-destructive">
              Access Denied: Super Administrator privileges required.
            </div>
          ) : (
            children
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
