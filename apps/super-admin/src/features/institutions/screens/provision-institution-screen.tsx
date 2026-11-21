"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProvisionInstitutionForm } from "../components/provision-institution-form";

export function ProvisionInstitutionScreen() {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* Navigation & Header */}
      <div className="flex flex-col gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-fit -ml-2 h-8 text-xs text-muted-foreground gap-1.5"
          nativeButton={false}
          render={<Link href="/institutions" />}
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Institutions</span>
        </Button>

        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Provision TVET Institution
          </h1>
          <p className="text-sm text-muted-foreground">
            Onboard a new educational institution, establish their tenant
            organization, and dispatch the initial principal invitation.
          </p>
        </div>
      </div>

      {/* Form Container */}
      <ProvisionInstitutionForm />
    </div>
  );
}
