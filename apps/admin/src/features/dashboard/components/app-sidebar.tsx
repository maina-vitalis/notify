"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { Building2, FileText, LayoutDashboard, LogOut } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAdminAuthStore } from "@/lib/stores/auth-store";
import { useAdminLogout, useCurrentUser } from "@/features/auth";
import logo from "@/assets/logo.png";

const navigationItems = [
  {
    title: "Dashboard Overview",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Departments",
    url: "/dashboard/departments",
    icon: Building2,
  },
  {
    title: "Memos",
    url: "/dashboard/memos",
    icon: FileText,
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { state } = useSidebar();
  const logout = useAdminLogout();

  const authUser = useAdminAuthStore((s) => s.user);
  const authMember = useAdminAuthStore((s) => s.member);
  const authInstitution = useAdminAuthStore((s) => s.institution);

  const { data: profileData } = useCurrentUser();

  const user = profileData?.user || authUser;
  const member = profileData?.member || authMember;
  const institution = profileData?.institution || authInstitution;

  const isCollapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon" className="border-r border-border" {...props}>
      {/* Brand Header */}
      <SidebarHeader className="border-b border-border/60 p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                <Image
                  src={logo}
                  alt="TVET MEMO Logo"
                  width={28}
                  height={28}
                  className="rounded-md"
                />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                <span className="truncate font-bold tracking-tight text-foreground">
                  {institution?.name || "Institution Admin"}
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {institution?.code && (
                    <span className="font-mono text-[10px] uppercase font-semibold text-muted-foreground">
                      {institution.code}
                    </span>
                  )}
                  <span className="inline-block size-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span className="text-[10px] text-muted-foreground">
                    Active
                  </span>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* Navigation Content */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Institution Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => {
                const isActive = pathname === item.url;
                const Icon = item.icon;

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.title}
                      render={<Link href={item.url} />}
                    >
                      <Icon className="size-4" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer Profile & Logout */}
      <SidebarFooter className="border-t border-border/60 p-2">
        <div className="flex flex-col gap-2">
          {!isCollapsed && user && (
            <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-muted/40 border border-border/40">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs">
                {user.name ? user.name.charAt(0).toUpperCase() : "A"}
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="truncate text-xs font-semibold text-foreground">
                  {user.name || "Administrator"}
                </span>
                <span className="truncate text-[11px] text-muted-foreground">
                  {user.email}
                </span>
              </div>
              <Badge
                variant="secondary"
                className="capitalize text-[10px] px-1.5 py-0 h-4 shrink-0 font-medium"
              >
                {member?.role || "Admin"}
              </Badge>
            </div>
          )}

          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={logout}
                tooltip="Sign Out"
                className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut className="size-4" />
                <span>Sign Out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
