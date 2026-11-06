import type { Metadata } from "next";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Administrators | TVET MEMO Super Admin",
  description: "Manage platform super administrators.",
};

export const instant = false;

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Administrators</h1>
        <p className="text-sm text-muted-foreground">
          Platform-level super administrators with root console access.
        </p>
      </div>

      <Card className="border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Admin Accounts</CardTitle>
          <CardDescription>
            Configured platform administrative users.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground space-y-3">
            <div className="p-3 rounded-full bg-muted">
              <Users className="size-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">
              Super Admin Directory
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
