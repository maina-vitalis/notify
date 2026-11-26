import type { Metadata } from "next";
import { InvitationsScreen } from "@/features/invitations";

export const metadata: Metadata = {
  title: "Invitations | TVET MEMO Super Admin",
  description: "Manage and create invitations for institution administrators.",
};

export default function InvitationsPage() {
  return <InvitationsScreen />;
}
