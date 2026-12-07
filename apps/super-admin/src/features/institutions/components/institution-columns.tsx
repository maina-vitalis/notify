import { MoreHorizontal } from "lucide-react";
import {
  createDataTableColumnHelper,
  DataTableColumnHeader,
} from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDate } from "@/lib/format";
import type {
  InstitutionRow,
  InstitutionStatus,
  SettableInstitutionStatus,
} from "../types/institution.types";
import { InstitutionStatusBadge } from "./institution-status-badge";

/** Menu/button label for each status the super-admin can move an institution to. */
export const STATUS_ACTION_LABELS: Record<SettableInstitutionStatus, string> = {
  active: "Reactivate",
  suspended: "Suspend",
  closed: "Close",
};

/** Statuses reachable from `current`; pending → active only happens via the invite. */
function availableActions(
  current: InstitutionStatus,
): SettableInstitutionStatus[] {
  return (["active", "suspended", "closed"] as const).filter(
    (next) => next !== current && !(current === "pending" && next === "active"),
  );
}

const helper = createDataTableColumnHelper<InstitutionRow>();

/** Columns for the institutions table; the last one holds the status menu. */
export function getInstitutionColumns({
  onChangeStatus,
}: {
  onChangeStatus: (
    institution: InstitutionRow,
    status: SettableInstitutionStatus,
  ) => void;
}) {
  return helper.columns([
    // the value is "name code" so the search box matches either; sorting still runs by name first
    helper.accessor((row) => `${row.name} ${row.code}`, {
      id: "name",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Institution" />
      ),
      sortFn: "text",
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-foreground">{row.original.name}</p>
          <p className="font-mono text-xs text-muted-foreground">
            {row.original.code}
          </p>
        </div>
      ),
    }),
    helper.accessor((row) => row.adminEmail ?? "", {
      id: "adminEmail",
      header: "Admin",
      cell: ({ getValue }) =>
        getValue() || <span className="text-muted-foreground">—</span>,
    }),
    helper.accessor("memberCount", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Members" />
      ),
      sortFn: "alphanumeric",
      enableGlobalFilter: false,
      cell: ({ getValue }) => (
        <span className="tabular-nums">{getValue()}</span>
      ),
    }),
    helper.accessor("status", {
      header: "Status",
      cell: ({ getValue }) => <InstitutionStatusBadge status={getValue()} />,
    }),
    helper.accessor("createdAt", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Created" />
      ),
      sortFn: "datetime",
      enableGlobalFilter: false,
      cell: ({ getValue }) => formatDate(getValue()),
    }),
    helper.display({
      id: "actions",
      meta: { cellClassName: "w-12 text-right" },
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Actions for ${row.original.name}`}
              />
            }
          >
            <MoreHorizontal className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            {availableActions(row.original.status).map((status) => (
              <DropdownMenuItem
                key={status}
                variant={status === "active" ? "default" : "destructive"}
                onClick={() => onChangeStatus(row.original, status)}
              >
                {STATUS_ACTION_LABELS[status]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    }),
  ]);
}
