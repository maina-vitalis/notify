"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  createDataTableColumnHelper,
  DataTableColumnHeader,
} from "@/components/data-table";
import type { Department } from "../types/departments.types";

interface DepartmentColumnsOptions {
  onEdit: (department: Department) => void;
  onDelete: (department: Department) => void;
}

const helper = createDataTableColumnHelper<Department>();

export function getDepartmentColumns({
  onEdit,
  onDelete,
}: DepartmentColumnsOptions) {
  return helper.columns([
    helper.accessor("name", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Department" />
      ),
      sortFn: "text",
      meta: { cellClassName: "font-medium text-foreground" },
    }),

    helper.accessor("code", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Code" />
      ),
      sortFn: "alphanumeric",
      cell: ({ getValue }) => (
        <span className="font-mono text-xs font-semibold uppercase text-muted-foreground">
          {getValue()}
        </span>
      ),
    }),

    helper.accessor("memberCount", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Members" />
      ),
      enableGlobalFilter: false,
      meta: { cellClassName: "text-muted-foreground" },
    }),

    helper.display({
      id: "actions",
      header: "Actions",
      meta: { headerClassName: "text-right" },
      cell: ({ row }) => {
        const d = row.original;
        return (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onEdit(d)}
              aria-label={`Edit ${d.name}`}
            >
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onDelete(d)}
              aria-label={`Delete ${d.name}`}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 />
            </Button>
          </div>
        );
      },
    }),
  ]);
}
