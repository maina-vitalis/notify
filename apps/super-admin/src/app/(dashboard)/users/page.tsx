import type { Metadata } from "next";
import { UsersScreen } from "@/features/users";

export const metadata: Metadata = {
  title: "Administrators | TVET MEMO Super Admin",
  description: "Manage platform super administrators.",
};

export default function UsersPage() {
  return <UsersScreen />;
}
