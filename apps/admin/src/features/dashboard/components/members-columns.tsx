"use client";

import { Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  createDataTableColumnHelper,
  DataTableColumnHeader,
} from "@/components/data-table";
import type {
  InstitutionMember,
  InstitutionRole,
} from "../types/members.types";
import { ROLE_OPTIONS, getRoleColorClass } from "../lib/roles";
import { MemberRoleSelect } from "./member-role-select";

export type MemberRoleFilter = "all" | "trainees" | "staff" | "admins";

/** ROLE_OPTIONS runs from trainee up to admin, so its index is the seniority rank. */
const ROLE_RANK = Object.fromEntries(
  ROLE_OPTIONS.map((option, index) => [option.value, index]),
) as Record<InstitutionRole, number>;

const ROLE_FILTER_MATCHERS: Record<
  Exclude<MemberRoleFilter, "all">,
  (role: InstitutionRole) => boolean
> = {
  trainees: (role) => role === "trainee",
  staff: (role) => role !== "trainee",
  admins: (role) => role === "admin",
};

interface MemberColumnsOptions {
  currentUserId?: string;
  updatingMemberId: string | null;
  onRoleChange: (memberId: string, role: InstitutionRole) => void;
  onEditDepartments: (member: InstitutionMember) => void;
}

const helper = createDataTableColumnHelper<InstitutionMember>();

export function getMemberColumns({
  currentUserId,
  updatingMemberId,
  onRoleChange,
  onEditDepartments,
}: MemberColumnsOptions) {
  return helper.columns([
    // Name + email are both searchable through this accessor
    helper.accessor(
      (m) => `${m.user?.name ?? ""} ${m.user?.email ?? ""}`.trim(),
      {
        id: "member",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Member" />
        ),
        sortFn: (a, b) =>
          (a.original.user?.name || a.original.user?.email || "").localeCompare(
            b.original.user?.name || b.original.user?.email || "",
          ),
        cell: ({ row }) => {
          const m = row.original;
          const isSelf = m.userId === currentUserId;
          const initial = (m.user?.name || m.user?.email || "?")
            .charAt(0)
            .toUpperCase();

          return (
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {initial}
              </div>
              <div className="flex flex-col">
                <span className="flex items-center gap-2 font-medium text-foreground">
                  {m.user?.name || "Unnamed Member"}
                  {isSelf && (
                    <Badge
                      variant="outline"
                      className="h-4 border-primary/40 px-1.5 py-0 font-mono text-[10px] text-primary"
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
          );
        },
      },
    ),

    helper.accessor("role", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Role" />
      ),
      sortFn: (a, b) => ROLE_RANK[a.original.role] - ROLE_RANK[b.original.role],
      filterFn: (row, _columnId, filter: MemberRoleFilter) =>
        filter === "all" || ROLE_FILTER_MATCHERS[filter](row.original.role),
      cell: ({ row }) => (
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${getRoleColorClass(
            row.original.role,
          )}`}
        >
          {row.original.role.replace("_", " ")}
        </span>
      ),
    }),

    // Codes + names so searching "ICT" or "Information" both match
    helper.accessor(
      (m) => (m.departments ?? []).map((d) => `${d.code} ${d.name}`).join(" "),
      {
        id: "departments",
        header: "Departments",
        enableSorting: false,
        cell: ({ row }) => {
          const m = row.original;
          return (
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
                <span className="text-xs italic text-muted-foreground">
                  Unassigned
                </span>
              )}
              <Building2 className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </button>
          );
        },
      },
    ),

    helper.accessor((m) => (m.createdAt ? new Date(m.createdAt) : undefined), {
      id: "createdAt",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Joined" />
      ),
      sortFn: "datetime",
      sortUndefined: "last",
      enableGlobalFilter: false,
      meta: { cellClassName: "text-xs text-muted-foreground" },
      cell: ({ getValue }) => {
        const date = getValue();
        return date
          ? date.toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            })
          : "—";
      },
    }),

    helper.display({
      id: "actions",
      header: "Change Role",
      meta: { headerClassName: "text-right", cellClassName: "text-right" },
      cell: ({ row }) => {
        const m = row.original;
        return (
          <MemberRoleSelect
            role={m.role}
            isSelf={m.userId === currentUserId}
            isUpdating={updatingMemberId === m.id}
            onRoleChange={(role) => onRoleChange(m.id, role)}
          />
        );
      },
    }),
  ]);
}
