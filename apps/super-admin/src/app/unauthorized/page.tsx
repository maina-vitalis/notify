import type { Metadata } from "next";
import { UnauthorizedScreen } from "@/features/auth";

export const metadata: Metadata = {
  title: "Unauthorized | TVET MEMO Super Admin",
  description: "Insufficient permissions to access this console.",
};

export default function UnauthorizedPage() {
  return <UnauthorizedScreen />;
}
