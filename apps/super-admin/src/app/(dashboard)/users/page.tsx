import type { Metadata } from "next";
import { UsersScreen } from "@/features/users";

export const metadata: Metadata = {
  title: "Users | TVET MEMO Super Admin",
  description: "Every user across all institutions.",
};

export default function UsersPage() {
  return <UsersScreen />;
}
