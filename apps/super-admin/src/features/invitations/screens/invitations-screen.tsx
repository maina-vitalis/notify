"use client";

import * as React from "react";
import { Mail, Search } from "lucide-react";
import type { ColumnFiltersState } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  invitationColumns,
  type InvitationStatusFilter,
} from "../components/invitation-columns";
import { useInvitations } from "../hooks/use-invitations";
import type { InvitationRow } from "../types/invitation.types";

const EMPTY: InvitationRow[] = [];
const getInvitationId = (row: InvitationRow) => row.id;

const STATUS_OPTIONS: { value: InvitationStatusFilter; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "expired", label: "Expired" },
  { value: "revoked", label: "Revoked" },
];

export function InvitationsScreen() {
  const { data = EMPTY, isLoading, isError, refetch } = useInvitations();
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState<InvitationStatusFilter>("all");

  const columnFilters = React.useMemo<ColumnFiltersState>(
    () => (status === "all" ? [] : [{ id: "status", value: status }]),
    [status],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Invitations</h1>
        <p className="text-sm text-muted-foreground">
          Admin invites sent when an institution is provisioned.
        </p>
      </div>

      <Card className="border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            All invitations
          </CardTitle>
          <CardDescription>
            An institution stays pending until its invite is accepted.
          </CardDescription>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
              <Input
                placeholder="Search by email or institution..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 pl-9"
              />
            </div>
            <NativeSelect
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as InvitationStatusFilter)
              }
              className="sm:w-44"
              aria-label="Filter by status"
            >
              {STATUS_OPTIONS.map((option) => (
                <NativeSelectOption key={option.value} value={option.value}>
                  {option.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <DataTable
            columns={invitationColumns}
            data={data}
            getRowId={getInvitationId}
            globalFilter={search}
            columnFilters={columnFilters}
            isLoading={isLoading}
            isError={isError}
            errorMessage="Failed to load invitations"
            onRetry={() => void refetch()}
            emptyState={
              <div className="flex flex-col items-center gap-2 text-center">
                <Mail className="size-8 text-muted-foreground/60" />
                <p className="text-sm font-medium">
                  {search || status !== "all"
                    ? "No invitations match these filters."
                    : "No invitations yet. Provisioning an institution sends one."}
                </p>
              </div>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
