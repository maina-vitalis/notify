"use client";

import { Globe, Mail } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { InstitutionDomain } from "../types/members.types";

interface DomainPolicyCardProps {
  domains: InstitutionDomain[];
  institutionName?: string;
  isLoading: boolean;
}

export function DomainPolicyCard({
  domains,
  institutionName,
  isLoading,
}: DomainPolicyCardProps) {
  return (
    <Card className="border border-border/80 bg-muted/20">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Globe className="size-4 text-primary" />
          <CardTitle className="text-base font-semibold">
            Self-Registration Domain Policy
          </CardTitle>
        </div>
        <CardDescription>
          Users with email addresses ending in these domains are automatically
          assigned to {institutionName || "your institution"} as Trainees upon
          registration.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex gap-2">
            <Skeleton className="h-7 w-32 rounded-lg" />
            <Skeleton className="h-7 w-28 rounded-lg" />
          </div>
        ) : domains.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            {domains.map((dom) => (
              <Badge
                key={dom.id}
                variant="outline"
                className="px-3 py-1 text-xs font-mono font-medium bg-background gap-1.5 shadow-2xs"
              >
                <Mail className="size-3 text-muted-foreground" />@{dom.domain}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground italic">
            No domains configured yet. Contact the Super Administrator to
            associate your institutional email domain.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
