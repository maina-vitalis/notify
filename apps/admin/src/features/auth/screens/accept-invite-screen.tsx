"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { AcceptInviteForm } from "../components/accept-invite-form";
import Link from "next/link";

export function AcceptInviteScreen() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 bg-background text-foreground">
      <div className="w-full max-w-md flex flex-col items-center space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Activate Access
          </h1>
          <p className="text-sm text-muted-foreground">
            Complete your details below to set up your administrator credentials
          </p>
        </div>

        {/* Accept Invite Form */}
        <AcceptInviteForm token={token} />

        {/* Footer */}
        <p className="text-xs text-muted-foreground text-center">
          Already activated your account?{" "}
          <Link
            href="/login"
            className="text-foreground underline underline-offset-4 hover:text-primary transition-colors"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
