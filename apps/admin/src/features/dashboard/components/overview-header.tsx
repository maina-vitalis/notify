"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface OverviewHeaderProps {
  institutionName?: string;
  institutionCode?: string;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function OverviewHeader({
  institutionName,
  institutionCode,
  onRefresh,
  isRefreshing,
}: OverviewHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Institution Overview
          </h1>
          {institutionCode && (
            <Badge
              variant="outline"
              className="font-mono text-xs uppercase px-2 py-0.5"
            >
              {institutionCode}
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Manage your institution&apos;s members, role delegations, and email
          domains for{" "}
          <span className="font-medium text-foreground">
            {institutionName || "your institution"}
          </span>
          .
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="gap-1.5"
        >
          <RefreshCw
            className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
          />
          <span>Refresh</span>
        </Button>
      </div>
    </div>
  );
}
