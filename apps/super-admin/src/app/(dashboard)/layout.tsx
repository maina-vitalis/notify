import { SuperAdminGuard } from "@/features/auth";
import { DashboardShell } from "@/features/dashboard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SuperAdminGuard>
      <DashboardShell>{children}</DashboardShell>
    </SuperAdminGuard>
  );
}
