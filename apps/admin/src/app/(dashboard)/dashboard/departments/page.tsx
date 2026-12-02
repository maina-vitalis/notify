import type { Metadata } from "next";
import { DepartmentsScreen } from "@/features/departments";

export const metadata: Metadata = {
  title: "Departments | TVET MEMO",
  description: "Manage your institution's departments.",
};

export default function DepartmentsPage() {
  return <DepartmentsScreen />;
}
