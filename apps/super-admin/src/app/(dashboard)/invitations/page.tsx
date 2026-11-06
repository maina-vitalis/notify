import type { Metadata } from "next";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MailPlus, Send } from "lucide-react";

export const metadata: Metadata = {
  title: "Invitations | TVET MEMO Super Admin",
  description: "Manage and create invitations for institution administrators.",
};

export const instant = false;

export default function InvitationsPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Invitations</h1>
          <p className="text-sm text-muted-foreground">
            Invite institution administrators and staff to join the platform.
          </p>
        </div>

        <Button className="gap-2 h-9 text-xs font-semibold">
          <MailPlus className="size-4" />
          <span>New Invitation</span>
        </Button>
      </div>

      {/* Invitations Placeholder Card */}
      <Card className="border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Pending & Sent Invitations
          </CardTitle>
          <CardDescription>
            Track issued invitation codes and acceptance status.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground space-y-3">
            <div className="p-3 rounded-full bg-muted">
              <Send className="size-6 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                No invitations created yet
              </p>
              <p className="text-xs text-muted-foreground max-w-sm">
                Get started by clicking &ldquo;New Invitation&rdquo; above to invite your
                first TVET institution administrator.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
