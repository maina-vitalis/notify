import type { Metadata } from "next";
import { OverviewScreen } from "@/features/dashboard";
export const instant = false;

export const metadata: Metadata = {
  title: "Institution Overview | TVET MEMO",
  description:
    "Manage your institution's members, role delegations, and email domains.",
};

export default function AdminDashboardPage() {
  return <OverviewScreen />;
}
