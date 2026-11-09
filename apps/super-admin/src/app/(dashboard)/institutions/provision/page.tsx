import type { Metadata } from "next";
import { ProvisionInstitutionScreen } from "@/features/institutions";

export const metadata: Metadata = {
  title: "Provision Institution | TVET MEMO Super Admin",
  description:
    "Provision a new TVET institution and dispatch initial administrator invitation.",
};

export const instant = false;

export default function ProvisionInstitutionPage() {
  return <ProvisionInstitutionScreen />;
}
