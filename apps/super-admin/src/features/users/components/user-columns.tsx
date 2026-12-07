import { BadgeCheck, Clock } from "lucide-react";
import { createDataTableColumnHelper } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { InstitutionStatusBadge } from "@/features/institutions/components/institution-status-badge";
import { formatDate, formatRole } from "@/lib/format";
import type { UserRow } from "../types/user.types";

const helper = createDataTableColumnHelper<UserRow>();

/** Read-only columns; no sort headers, since sorting one server page would mislead. */
export const userColumns = helper.columns([
  helper.accessor("name", {
    header: "User",
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-foreground">{row.original.name}</p>
        <p className="text-xs text-muted-foreground">{row.original.email}</p>
      </div>
    ),
  }),
  helper.accessor("institutionName", {
    header: "Institution",
    cell: ({ row }) => {
      const { institutionName, institutionStatus } = row.original;
      if (!institutionName) {
        return <span className="text-muted-foreground">No institution</span>;
      }
      return (
        <div className="flex items-center gap-2">
          <span>{institutionName}</span>
          {institutionStatus && institutionStatus !== "active" ? (
            <InstitutionStatusBadge status={institutionStatus} />
          ) : null}
        </div>
      );
    },
  }),
  helper.accessor("role", {
    header: "Role",
    cell: ({ getValue }) => {
      const role = getValue();
      return role ? (
        <Badge variant={role === "admin" ? "default" : "secondary"}>
          {formatRole(role)}
        </Badge>
      ) : (
        <span className="text-muted-foreground">—</span>
      );
    },
  }),
  helper.accessor("emailVerified", {
    header: "Email",
    cell: ({ getValue }) =>
      getValue() ? (
        <span className="inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
          <BadgeCheck className="size-3.5" /> Verified
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="size-3.5" /> Unverified
        </span>
      ),
  }),
  helper.accessor("createdAt", {
    header: "Joined",
    cell: ({ getValue }) => formatDate(getValue()),
  }),
]);
