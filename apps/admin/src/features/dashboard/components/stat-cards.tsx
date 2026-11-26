"use client";

import { Users, GraduationCap, ShieldCheck, Globe } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface StatCardsProps {
  totalMembers: number;
  traineeCount: number;
  staffCount: number;
  activeDomains: number;
  isLoadingMembers: boolean;
  isLoadingDomains: boolean;
}

export function StatCards({
  totalMembers,
  traineeCount,
  staffCount,
  activeDomains,
  isLoadingMembers,
  isLoadingDomains,
}: StatCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Total Members */}
      <Card className="shadow-xs hover:border-primary/40 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Members
          </CardTitle>
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <Users className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          {isLoadingMembers ? (
            <Skeleton className="h-8 w-20" />
          ) : (
            <div className="text-2xl font-bold tracking-tight text-foreground">
              {totalMembers}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            Registered active accounts
          </p>
        </CardContent>
      </Card>

      {/* Trainees */}
      <Card className="shadow-xs hover:border-primary/40 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Trainees
          </CardTitle>
          <div className="p-2 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
            <GraduationCap className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          {isLoadingMembers ? (
            <Skeleton className="h-8 w-20" />
          ) : (
            <div className="text-2xl font-bold tracking-tight text-foreground">
              {traineeCount}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            Self-registered students
          </p>
        </CardContent>
      </Card>

      {/* Staff & Faculty */}
      <Card className="shadow-xs hover:border-primary/40 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Staff &amp; Faculty
          </CardTitle>
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <ShieldCheck className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          {isLoadingMembers ? (
            <Skeleton className="h-8 w-20" />
          ) : (
            <div className="text-2xl font-bold tracking-tight text-foreground">
              {staffCount}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            Instructors &amp; administrators
          </p>
        </CardContent>
      </Card>

      {/* Authorized Domains */}
      <Card className="shadow-xs hover:border-primary/40 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Active Domains
          </CardTitle>
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Globe className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          {isLoadingDomains ? (
            <Skeleton className="h-8 w-20" />
          ) : (
            <div className="text-2xl font-bold tracking-tight text-foreground">
              {activeDomains}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            Authorized email domain filters
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
