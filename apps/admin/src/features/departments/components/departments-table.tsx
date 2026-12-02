"use client";

import * as React from "react";
import { Building2, Search } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/data-table";
import type { Department } from "../types/departments.types";
import { getDepartmentColumns } from "./departments-columns";

const getDepartmentId = (department: Department) => department.id;

interface DepartmentsTableProps {
  departments: Department[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onEdit: (department: Department) => void;
  onDelete: (department: Department) => void;
}

export function DepartmentsTable({
  departments,
  isLoading,
  isError,
  onRetry,
  onEdit,
  onDelete,
}: DepartmentsTableProps) {
  const [searchQuery, setSearchQuery] = React.useState("");

  const columns = React.useMemo(
    () => getDepartmentColumns({ onEdit, onDelete }),
    [onEdit, onDelete],
  );

  return (
    <Card className="border border-border shadow-2xs">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold">Departments</CardTitle>
        <CardDescription>
          Members join a department at registration, and memos can be targeted
          to one or more departments.
        </CardDescription>

        <div className="relative mt-4">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground pointer-events-none" />
          <Input
            type="text"
            placeholder="Search departments by name or code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <DataTable
          columns={columns}
          data={departments}
          getRowId={getDepartmentId}
          globalFilter={searchQuery}
          isLoading={isLoading}
          isError={isError}
          errorMessage="Failed to load departments"
          onRetry={onRetry}
          emptyState={
            <div className="flex flex-col items-center justify-center space-y-2 text-center">
              <Building2 className="size-8 text-muted-foreground/60" />
              <p className="text-sm font-medium text-foreground">
                No departments found
              </p>
              <p className="max-w-sm text-xs text-muted-foreground">
                {searchQuery
                  ? `No departments match "${searchQuery}".`
                  : "Create your first department so new members can select it when they register."}
              </p>
            </div>
          }
        />
      </CardContent>
    </Card>
  );
}
