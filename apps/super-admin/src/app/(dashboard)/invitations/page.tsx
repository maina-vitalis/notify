import type { Metadata } from "next";
import { InvitationsScreen } from "@/features/invitations";

export const metadata: Metadata = {
  title: "Invitations | TVET MEMO Super Admin",
  description: "Admin invitations and their status.",
};

export default function InvitationsPage() {
  return <InvitationsScreen />;
}
