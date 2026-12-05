import {
  createDataTableColumnHelper,
  DataTableColumnHeader,
} from "@/components/data-table";
import { InstitutionMemo } from "../types/memos.types";
import { Badge } from "@/components/ui/badge";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";

export const formatRole = (role: string) =>
  role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const helper = createDataTableColumnHelper<InstitutionMemo>();

export function getMemoColumns({
  onView,
}: {
  onView: (memo: InstitutionMemo) => void;
}) {
  return helper.columns([
    helper.accessor("title", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Memo" />
      ),
      sortFn: "text",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.priority === "urgent" && (
            <Badge variant="destructive">Urgent</Badge>
          )}
          <span className="font-medium text-foreground line-clamp-1">
            {row.original.title}
          </span>
        </div>
      ),
    }),

    helper.accessor((memo) => memo.author?.name ?? "Unknown", {
      id: "author",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Sent by" />
      ),
      sortFn: "text",
      cell: ({ row, getValue }) => (
        <div>
          <p className="text-sm text-foreground">{getValue()}</p>
          <p className="text-xs text-muted-foreground">
            {formatRole(row.original.senderRoleSnapShot)}
          </p>
        </div>
      ),
    }),

    helper.accessor("readCount", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Read" />
      ),
      enableGlobalFilter: false,
      cell: ({ row }) => {
        const { readCount, audienceCount } = row.original;
        const percent = audienceCount
          ? Math.round((readCount / audienceCount) * 100)
          : 0;
        return (
          <span className="text-sm tabular-nums">
            {readCount} / {audienceCount}
            <span className="ml-1.5 text-xs text-muted-foreground">
              ({percent}%)
            </span>
          </span>
        );
      },
    }),

    helper.accessor("status", {
      header: "Status",
      cell: ({ getValue }) =>
        getValue() === "archived" ? (
          <Badge variant="secondary">Archived</Badge>
        ) : (
          <Badge variant="outline">Published</Badge>
        ),
    }),

    helper.accessor("createdAt", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Sent" />
      ),
      sortFn: "text",
      enableGlobalFilter: false,
      cell: ({ getValue }) => (
        <span className="text-sm text-muted-foreground whitespace-nowrap">
          {formatDate(getValue())}
        </span>
      ),
    }),

    helper.display({
      id: "actions",
      header: "",
      meta: { headerClassName: "text-right" },
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onView(row.original)}
            aria-label={`View ${row.original.title}`}
          >
            <Eye />
          </Button>
        </div>
      ),
    }),
  ]);
}
