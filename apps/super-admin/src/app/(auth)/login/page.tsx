import type { Metadata } from "next";
import { LoginScreen } from "@/features/auth";

export const metadata: Metadata = {
  title: "Super Admin Login | TVET MEMO",
  description:
    "Secure authentication portal for TVET MEMO Super Administrators.",
};

export default function LoginPage() {
  return <LoginScreen />;
}
