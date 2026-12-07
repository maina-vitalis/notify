"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Users, ShieldOff, Mail } from "lucide-react";
import { LucideIcon } from "lucide-react/types";
import { useConsoleStats } from "../hooks/use-dashboard";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface StatCardProps {
  title: string;
  icon: LucideIcon;
  value?: number;
  hint: string;
  isLoading: boolean;
}

function StatCard({
  title,
  icon: Icon,
  value,
  hint,
  isLoading,
}: StatCardProps) {
  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-16" />
        ) : (
          <div className="text-2xl font-bold tabular-nums">{value ?? 0}</div>
        )}
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

export function OverviewScreen() {
  const { data, isLoading, error } = useConsoleStats();
  const inst = data?.institutions;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Console Overview</h1>
        <p className="text-sm text-muted-foreground">
          Welcome to the TVET MEMO Super Administrator workspace.
        </p>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Institutions"
          icon={Building2}
          value={inst?.total}
          hint={
            inst
              ? `${inst.active} active · ${inst.pending} pending`
              : "All institutions"
          }
          isLoading={isLoading}
        />
        <StatCard
          title="Suspended / Closed"
          icon={ShieldOff}
          value={inst ? inst.suspended + inst.closed : undefined}
          hint={
            inst
              ? `${inst.suspended} suspended · ${inst.closed} closed`
              : "Blocked institutions"
          }
          isLoading={isLoading}
        />
        <StatCard
          title="Users"
          icon={Users}
          value={data?.users}
          hint="Members across all institutions"
          isLoading={isLoading}
        />
        <StatCard
          title="Pending invites"
          icon={Mail}
          value={data?.pendingInvites}
          hint="Not yet accepted or expired"
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
