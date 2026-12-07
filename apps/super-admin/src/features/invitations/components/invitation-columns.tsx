import { formatDistanceToNow } from "date-fns";
import {
  createDataTableColumnHelper,
  DataTableColumnHeader,
} from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatRole } from "@/lib/format";
import { cn } from "cn";
import type {
  InvitationRow,
  InvitationStatus,
} from "../types/invitation.types";

/** "all" or one invitation status, for the status dropdown. */
export type InvitationStatusFilter = "all" | InvitationStatus;

const STATUS_STYLES: Record<InvitationStatus, string> = {
  pending:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  accepted:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  expired: "border-border bg-muted text-muted-foreground",
  revoked: "border-destructive/30 bg-destructive/10 text-destructive",
};

const helper = createDataTableColumnHelper<InvitationRow>();

export const invitationColumns = helper.columns([
  helper.accessor("email", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Invited" />
    ),
    sortFn: "text",
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-foreground">{row.original.email}</p>
        <p className="text-xs text-muted-foreground">
          {formatRole(row.original.role)}
        </p>
      </div>
    ),
  }),
  helper.accessor("institutionName", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Institution" />
    ),
    sortFn: "text",
  }),
  helper.accessor("status", {
    header: "Status",
    enableGlobalFilter: false,
    filterFn: (row, _columnId, filter: InvitationStatusFilter) =>
      filter === "all" || row.original.status === filter,
    cell: ({ getValue }) => (
      <Badge
        variant="outline"
        className={cn("capitalize", STATUS_STYLES[getValue()])}
      >
        {getValue()}
      </Badge>
    ),
  }),
  helper.accessor("createdAt", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Sent" />
    ),
    sortFn: "datetime",
    enableGlobalFilter: false,
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  helper.accessor("expiresAt", {
    header: "Expires",
    enableGlobalFilter: false,
    // only meaningful while the invite can still be used
    cell: ({ row, getValue }) =>
      row.original.status === "pending" ? (
        <span className="text-sm">
          {formatDistanceToNow(new Date(getValue()), { addSuffix: true })}
        </span>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  }),
]);
