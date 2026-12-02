"use client";

import * as React from "react";
import { AlertCircle, Building2, Pencil, Search, Trash2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { Department } from "../types/departments.types";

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

  const filteredDepartments = React.useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return departments;
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(query) ||
        d.code.toLowerCase().includes(query),
    );
  }, [departments, searchQuery]);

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
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between py-2 border-b"
              >
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-8 w-20" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center p-8 text-center space-y-3">
            <AlertCircle className="size-8 text-destructive" />
            <p className="text-sm font-medium text-destructive">
              Failed to load departments
            </p>
            <Button variant="outline" size="sm" onClick={onRetry}>
              Retry
            </Button>
          </div>
        ) : filteredDepartments.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center space-y-2">
            <Building2 className="size-8 text-muted-foreground/60" />
            <p className="text-sm font-medium text-foreground">
              No departments found
            </p>
            <p className="text-xs text-muted-foreground max-w-sm">
              {searchQuery
                ? `No departments match "${searchQuery}".`
                : "Create your first department so new members can select it when they register."}
            </p>
          </div>
        ) : (
          <div className="relative w-full overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase font-medium text-muted-foreground">
                <tr>
                  <th scope="col" className="px-6 py-3">
                    Department
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Code
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Members
                  </th>
                  <th scope="col" className="px-6 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredDepartments.map((d) => (
                  <tr
                    key={d.id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-foreground">
                      {d.name}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono text-xs font-semibold uppercase text-muted-foreground">
                        {d.code}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {d.memberCount}
                    </td>
                    <td className="px-6 py-4">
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
