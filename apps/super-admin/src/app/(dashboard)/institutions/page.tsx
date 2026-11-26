import type { Metadata } from "next";
import { InstitutionsScreen } from "@/features/institutions";

export const metadata: Metadata = {
  title: "Institutions | TVET MEMO Super Admin",
  description: "Manage registered TVET institutions.",
};

export default function InstitutionsPage() {
  return <InstitutionsScreen />;
}
