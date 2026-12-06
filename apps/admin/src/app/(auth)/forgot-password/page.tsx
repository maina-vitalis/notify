import type { Metadata } from "next";
import { ForgotPasswordScreen } from "@/features/auth";

export const metadata: Metadata = {
  title: "Forgot Password | TVET MEMO",
  description: "Request a code to reset your administrator password.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordScreen />;
}
