"use client";

import * as React from "react";
import { Search, RefreshCw, AlertCircle, Users, Building2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  InstitutionMember,
  InstitutionRole,
} from "../types/members.types";
import { ROLE_OPTIONS, getRoleColorClass } from "../lib/roles";

const ROLE_FILTERS = [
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
    React.useState<string>("all");

  const filteredMembers = React.useMemo(() => {
    return members.filter((m) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        m.user?.name?.toLowerCase().includes(query) ||
        m.user?.email?.toLowerCase().includes(query) ||
        m.role?.toLowerCase().includes(query) ||
        m.departments?.some(
          (d) =>
            d.name.toLowerCase().includes(query) ||
            d.code.toLowerCase().includes(query),
        );

      if (!matchesSearch) return false;

      if (selectedRoleFilter === "all") return true;
      if (selectedRoleFilter === "trainees") return m.role === "trainee";
      if (selectedRoleFilter === "staff") return m.role !== "trainee";
      if (selectedRoleFilter === "admins") return m.role === "admin";

      return m.role === selectedRoleFilter;
    });
  }, [members, searchQuery, selectedRoleFilter]);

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
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between py-2 border-b"
              >
                <div className="space-y-1">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-56" />
                </div>
                <Skeleton className="h-8 w-32" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center p-8 text-center space-y-3">
            <AlertCircle className="size-8 text-destructive" />
            <p className="text-sm font-medium text-destructive">
              Failed to load institution members
            </p>
            <Button variant="outline" size="sm" onClick={onRetry}>
              Retry
            </Button>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center space-y-2">
            <Users className="size-8 text-muted-foreground/60" />
            <p className="text-sm font-medium text-foreground">
              No members found
            </p>
            <p className="text-xs text-muted-foreground max-w-sm">
              {searchQuery
                ? `No members match "${searchQuery}". Try adjusting your search query or role filter.`
                : "Members will appear here once trainees or staff sign in with their institutional email."}
            </p>
          </div>
        ) : (
          <div className="relative w-full overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase font-medium text-muted-foreground">
                <tr>
                  <th scope="col" className="px-6 py-3">
                    Member Name & Email
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Current Role
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Departments
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Joined Date
                  </th>
                  <th scope="col" className="px-6 py-3 text-right">
                    Promote / Change Role
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredMembers.map((m) => {
                  const isSelf = m.userId === currentUserId;
                  const isUpdating = updatingMemberId === m.id;

                  return (
                    <tr
                      key={m.id}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      {/* Name & Email */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
                            {m.user?.name
                              ? m.user.name.charAt(0).toUpperCase()
                              : m.user?.email?.charAt(0).toUpperCase() || "?"}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-medium text-foreground flex items-center gap-2">
                              {m.user?.name || "Unnamed Member"}
                              {isSelf && (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] px-1.5 py-0 h-4 border-primary/40 text-primary font-mono"
                                >
                                  You
                                </Badge>
                              )}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {m.user?.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${getRoleColorClass(
                            m.role,
                          )}`}
                        >
                          {m.role.replace("_", " ")}
                        </span>
                      </td>

                      {/* Departments */}
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => onEditDepartments(m)}
                          className="group flex flex-wrap items-center gap-1 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          title="Edit departments"
                        >
                          {m.departments?.length ? (
                            m.departments.map((d) => (
                              <Badge
                                key={d.id}
                                variant="secondary"
                                className="font-mono text-[10px] uppercase"
                                title={d.name}
                              >
                                {d.code}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground italic">
                              Unassigned
                            </span>
                          )}
                          <Building2 className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                        </button>
                      </td>

                      {/* Joined Date */}
                      <td className="px-6 py-4 text-xs text-muted-foreground">
                        {m.createdAt
                          ? new Date(m.createdAt).toLocaleDateString(
                              undefined,
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )
                          : "—"}
                      </td>

                      {/* Role Assignment Action */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <select
                            value={m.role}
                            disabled={isSelf || isUpdating}
                            onChange={(e) =>
                              onRoleChange(
                                m.id,
                                e.target.value as InstitutionRole,
                              )
                            }
                            className={`h-8 rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground transition-all focus:border-primary focus:ring-1 focus:ring-primary outline-none cursor-pointer ${
                              isSelf
                                ? "opacity-50 cursor-not-allowed"
                                : "hover:border-foreground/40"
                            }`}
                            title={
                              isSelf
                                ? "You cannot modify your own administrator role"
                                : "Select a new role to promote or change member role"
                            }
                          >
                            {ROLE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>

                          {isUpdating && (
                            <RefreshCw className="size-3.5 animate-spin text-primary" />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
