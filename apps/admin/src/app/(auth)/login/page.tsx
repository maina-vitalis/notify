import type { Metadata } from "next";
import { LoginScreen } from "@/features/auth";

export const metadata: Metadata = {
  title: "Admin Sign In | TVET MEMO",
  description: "Secure authentication portal for Institution Administrators.",
};

export default function LoginPage() {
  return <LoginScreen />;
}
