import type { Metadata } from "next";
import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Plus } from "lucide-react";

export const metadata: Metadata = {
  title: "Institutions | TVET MEMO Super Admin",
  description: "Manage registered TVET institutions.",
};

export const instant = false;

export default function InstitutionsPage() {
  return (
    <div className="space-y-6">
      {/* Header with Provision Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Institutions</h1>
          <p className="text-sm text-muted-foreground">
            View, provision, and configure participating TVET institutions and
            colleges.
          </p>
        </div>

        <Button
          className="gap-2 h-9 text-xs font-semibold"
          render={<Link href="/institutions/provision" />}
          nativeButton={false}
        >
          <Plus className="size-4" />
          <span>Provision Institution</span>
        </Button>
      </div>

      <Card className="border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Registered Institutions
          </CardTitle>
          <CardDescription>
            List of all TVET institutions connected to the system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground space-y-4">
            <div className="p-3 rounded-full bg-muted">
              <Building2 className="size-6 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                No institutions provisioned yet
              </p>
              <p className="text-xs text-muted-foreground max-w-sm">
                Get started by provisioning your first TVET institution and
                dispatching the founding administrator invitation.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs font-semibold"
              render={<Link href="/institutions/provision" />}
              nativeButton={false}
            >
              <Plus className="size-3.5" />
              <span>Provision Institution</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
