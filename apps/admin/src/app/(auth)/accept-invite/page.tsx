import type { Metadata } from "next";
import * as React from "react";
import { AcceptInviteScreen } from "@/features/auth";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Accept Invitation | TVET MEMO",
  description: "Activate your institution administrator account.",
};

export default function AcceptInvitePage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center p-4 bg-background">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <AcceptInviteScreen />
    </React.Suspense>
  );
}
