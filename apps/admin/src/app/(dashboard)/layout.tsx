import { AdminGuard } from "@/features/auth";
import { DashboardShell } from "@/features/dashboard";

// AdminGuard gates the dashboard on client-side auth, so navigations here
// intentionally wait for the session; opt out of instant-nav validation.
export const instant = false;

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminGuard>
      <DashboardShell>{children}</DashboardShell>
    </AdminGuard>
  );
}
