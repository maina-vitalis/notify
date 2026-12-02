"use client";

import * as React from "react";
import { Search, Users } from "lucide-react";
import type { ColumnFiltersState } from "@tanstack/react-table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/data-table";
import type {
  InstitutionMember,
  InstitutionRole,
} from "../types/members.types";
import { getMemberColumns, type MemberRoleFilter } from "./members-columns";

const getMemberId = (member: InstitutionMember) => member.id;

const ROLE_FILTERS: { key: MemberRoleFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "trainees", label: "Trainees" },
  { key: "staff", label: "Staff & Faculty" },
  { key: "admins", label: "Admins" },
];

interface MembersTableProps {
  members: InstitutionMember[];
  currentUserId?: string;
  updatingMemberId: string | null;
  onRoleChange: (memberId: string, role: InstitutionRole) => void;
  onEditDepartments: (member: InstitutionMember) => void;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function MembersTable({
  members,
  currentUserId,
  updatingMemberId,
  onRoleChange,
  onEditDepartments,
  isLoading,
  isError,
  onRetry,
}: MembersTableProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedRoleFilter, setSelectedRoleFilter] =
    React.useState<MemberRoleFilter>("all");

  const columns = React.useMemo(
    () =>
      getMemberColumns({
        currentUserId,
        updatingMemberId,
        onRoleChange,
        onEditDepartments,
      }),
    [currentUserId, updatingMemberId, onRoleChange, onEditDepartments],
  );

  const columnFilters = React.useMemo<ColumnFiltersState>(
    () =>
      selectedRoleFilter === "all"
        ? []
        : [{ id: "role", value: selectedRoleFilter }],
    [selectedRoleFilter],
  );

  return (
    <Card className="border border-border shadow-2xs">
      <CardHeader className="pb-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle className="text-lg font-semibold">
              Institution Members
            </CardTitle>
            <CardDescription>
              Review all registered members and promote staff to roles like
              Trainer, HOD, Dean, or Principal.
            </CardDescription>
          </div>

          {/* Role Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {ROLE_FILTERS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSelectedRoleFilter(tab.key)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  selectedRoleFilter === tab.key
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search bar */}
        <div className="relative mt-4">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground pointer-events-none" />
          <Input
            type="text"
            placeholder="Search members by name, email, role, or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <DataTable
          columns={columns}
          data={members}
          getRowId={getMemberId}
          globalFilter={searchQuery}
          columnFilters={columnFilters}
          isLoading={isLoading}
          isError={isError}
          errorMessage="Failed to load institution members"
          onRetry={onRetry}
          emptyState={
            <div className="flex flex-col items-center justify-center space-y-2 text-center">
              <Users className="size-8 text-muted-foreground/60" />
              <p className="text-sm font-medium text-foreground">
                No members found
              </p>
              <p className="max-w-sm text-xs text-muted-foreground">
                {searchQuery
                  ? `No members match "${searchQuery}". Try adjusting your search query or role filter.`
                  : "Members will appear here once trainees or staff sign in with their institutional email."}
              </p>
            </div>
          }
        />
      </CardContent>
    </Card>
  );
}
