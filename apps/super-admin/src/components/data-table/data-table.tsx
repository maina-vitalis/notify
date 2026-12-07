"use client";

import * as React from "react";
import { AlertCircle, Inbox } from "lucide-react";
import { functionalUpdate, useTable } from "@tanstack/react-table";
import type {
  ColumnFiltersState,
  PaginationState,
  RowData,
} from "@tanstack/react-table";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { dataTableFeatures } from "./data-table-features";
import type { DataTableColumnDef } from "./data-table-features";
import { DataTablePagination } from "./data-table-pagination";

const EMPTY_COLUMN_FILTERS: ColumnFiltersState = [];
const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50];

/**
 * Server-side paging: `data` is already one page, and the owner fetches the
 * next one when `onPaginationChange` fires. The owner also resets
 * `pageIndex` to 0 when its own search or filters change.
 */
export interface DataTableServerPagination {
  pageIndex: number;
  pageSize: number;
  /** Total rows across every page, from the server. */
  rowCount: number;
  onPaginationChange: (pagination: PaginationState) => void;
}

export interface DataTableProps<TData extends RowData> {
  /** Column definitions; build them with `createDataTableColumnHelper` and keep them memoised. */
  columns: ReadonlyArray<DataTableColumnDef<TData>>;
  data: TData[];
  /** Stable row identity (defaults to the row index). */
  getRowId?: (row: TData) => string;
  /** Case-insensitive search across every column that allows global filtering. */
  globalFilter?: string;
  /** Per-column filters, e.g. `[{ id: "role", value: "staff" }]`. */
  columnFilters?: ColumnFiltersState;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  /** Rendered in place of the rows when nothing matches. */
  emptyState?: React.ReactNode;
  pageSize?: number;
  pageSizeOptions?: number[];
  /** Switch to server-side paging (see DataTableServerPagination). */
  serverPagination?: DataTableServerPagination;
  className?: string;
}

/**
 * Reusable client-side table: sorting, filtering and pagination on top of
 * the shadcn table primitives. Owners pass columns + data and (optionally)
 * search / filter values; the table handles the rest.
 */
export function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  globalFilter = "",
  columnFilters = EMPTY_COLUMN_FILTERS,
  isLoading = false,
  isError = false,
  errorMessage = "Failed to load data",
  onRetry,
  emptyState,
  pageSize = DEFAULT_PAGE_SIZE_OPTIONS[0],
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  serverPagination,
  className,
}: DataTableProps<TData>) {
  // Pagination is owned here so refetches (e.g. after a role change) keep
  // the current page, while a new search or filter goes back to page one.
  const [localPagination, setLocalPagination] =
    React.useState<PaginationState>({
      pageIndex: 0,
      pageSize,
    });
  const pagination: PaginationState = serverPagination
    ? {
        pageIndex: serverPagination.pageIndex,
        pageSize: serverPagination.pageSize,
      }
    : localPagination;
  const setPagination = (
    updater: PaginationState | ((prev: PaginationState) => PaginationState),
  ) => {
    const next = functionalUpdate(updater, pagination);
    if (serverPagination) serverPagination.onPaginationChange(next);
    else setLocalPagination(next);
  };
  const [appliedFilters, setAppliedFilters] = React.useState({
    globalFilter,
    columnFilters,
  });
  if (
    appliedFilters.globalFilter !== globalFilter ||
    appliedFilters.columnFilters !== columnFilters
  ) {
    setAppliedFilters({ globalFilter, columnFilters });
    // in server mode the owner resets its own page when its query changes
    if (!serverPagination) {
      setLocalPagination((prev) => ({ ...prev, pageIndex: 0 }));
    }
  }

  const table = useTable({
    features: dataTableFeatures,
    columns: columns as DataTableColumnDef<TData>[],
    data,
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
    globalFilterFn: "includesString",
    autoResetPageIndex: false,
    manualPagination: serverPagination !== undefined,
    rowCount: serverPagination?.rowCount,
    state: { globalFilter, columnFilters, pagination },
    onPaginationChange: (updater) => setPagination(updater),
  });

  const { pageIndex, pageSize: currentPageSize } = pagination;
  const headerGroups = table.getHeaderGroups();
  const rows = table.getRowModel().rows;
  const columnCount = table.getAllLeafColumns().length;

  // Rows can disappear (deletes, refetches): never sit past the last page.
  const pageCount = table.getPageCount();
  // (server mode: the owner's page comes from its own query, so leave it be)
  if (!serverPagination && pageCount > 0 && pageIndex >= pageCount) {
    setLocalPagination((prev) => ({ ...prev, pageIndex: pageCount - 1 }));
  }

  const renderBody = () => {
    if (isLoading) {
      return Array.from({ length: Math.min(currentPageSize, 5) }, (_, i) => (
        <TableRow key={`skeleton-${i}`} className="hover:bg-transparent">
          {Array.from({ length: columnCount }, (_, j) => (
            <TableCell key={j} className="px-6 py-4">
              <Skeleton className="h-4 w-full max-w-40" />
            </TableCell>
          ))}
        </TableRow>
      ));
    }

    if (isError) {
      return (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={columnCount} className="p-8">
            <div className="flex flex-col items-center justify-center gap-3 text-center">
              <AlertCircle className="size-8 text-destructive" />
              <p className="text-sm font-medium text-destructive">
                {errorMessage}
              </p>
              {onRetry ? (
                <Button variant="outline" size="sm" onClick={onRetry}>
                  Retry
                </Button>
              ) : null}
            </div>
          </TableCell>
        </TableRow>
      );
    }

    if (rows.length === 0) {
      return (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={columnCount} className="p-12 whitespace-normal">
            {emptyState ?? (
              <div className="flex flex-col items-center gap-2 text-center">
                <Inbox className="size-8 text-muted-foreground/60" />
                <p className="text-sm font-medium">No results</p>
              </div>
            )}
          </TableCell>
        </TableRow>
      );
    }

    return rows.map((row) => (
      <TableRow key={row.id} className="hover:bg-muted/30">
        {row.getAllCells().map((cell) => (
          <TableCell
            key={cell.id}
            className={cn(
              "px-6 py-4",
              cell.column.columnDef.meta?.cellClassName,
            )}
          >
            <table.FlexRender cell={cell} />
          </TableCell>
        ))}
      </TableRow>
    ));
  };

  const totalRows = table.getRowCount();
  const showPagination = !isLoading && !isError && totalRows > 0;

  return (
    <div className={className}>
      <Table>
        <TableHeader className="bg-muted/40">
          {headerGroups.map((group) => (
            <TableRow key={group.id} className="hover:bg-transparent">
              {group.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className={cn(
                    "px-6 text-xs font-medium uppercase text-muted-foreground",
                    header.column.columnDef.meta?.headerClassName,
                  )}
                >
                  {header.isPlaceholder ? null : (
                    <table.FlexRender header={header} />
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>{renderBody()}</TableBody>
      </Table>

      {showPagination ? (
        <DataTablePagination
          pageIndex={pageIndex}
          pageSize={currentPageSize}
          pageCount={pageCount}
          totalRows={totalRows}
          pageSizeOptions={pageSizeOptions}
          canPreviousPage={table.getCanPreviousPage()}
          canNextPage={table.getCanNextPage()}
          onPreviousPage={() => table.previousPage()}
          onNextPage={() => table.nextPage()}
          onPageSizeChange={(size) => table.setPageSize(size)}
        />
      ) : null}
    </div>
  );
}
