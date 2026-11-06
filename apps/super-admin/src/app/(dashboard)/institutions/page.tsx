import type { Metadata } from "next";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Building2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Institutions | TVET MEMO Super Admin",
  description: "Manage registered TVET institutions.",
};

export const instant = false;

export default function InstitutionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Institutions</h1>
        <p className="text-sm text-muted-foreground">
          View and configure participating TVET institutions and colleges.
        </p>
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
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground space-y-3">
            <div className="p-3 rounded-full bg-muted">
              <Building2 className="size-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">
              No institutions registered
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
