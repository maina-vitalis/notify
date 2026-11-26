import type { Metadata } from "next";
import { OverviewScreen } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "Dashboard | TVET MEMO Super Admin",
  description: "Administrative overview and management console.",
};

export default function DashboardPage() {
  return <OverviewScreen />;
}
