import type { Metadata } from "next";
import * as React from "react";
import { Loader2 } from "lucide-react";
import { ResetPasswordScreen } from "@/features/auth";

export const metadata: Metadata = {
  title: "Reset Password | TVET MEMO",
  description: "Choose a new administrator password.",
};

export default function ResetPasswordPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center p-4 bg-background">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <ResetPasswordScreen />
    </React.Suspense>
  );
}
