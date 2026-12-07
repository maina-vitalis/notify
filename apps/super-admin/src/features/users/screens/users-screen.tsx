"use client";
import * as React from "react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Search, Users } from "lucide-react";
import { UserRow } from "../types/user.types";
import { useDebouncedValue } from "../hooks/use-debounced-value";
import { useInstitutions } from "@/features/institutions";
import { useUsers } from "../hooks/use-users";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { userColumns } from "../components/user-columns";
import { DataTable } from "@/components/data-table";

const EMPTY: UserRow[] = [];
const getUserId = (row: UserRow) => row.id;

export function UsersScreen() {
  const [search, setSearch] = React.useState("");
  const [institutionId, setInstitutionId] = React.useState("");
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 20,
  });

  const debouncedSearch = useDebouncedValue(search.trim());
  const { data: institutions } = useInstitutions();

  const { data, isLoading, isError, isPlaceholderData, refetch } = useUsers({
    search: debouncedSearch || undefined,
    institutionId: institutionId || undefined,
    page: pagination.pageIndex + 1, // the table counts from 0, the API from 1
    pageSize: pagination.pageSize,
  });

  const goToFirstPage = () => setPagination((p) => ({ ...p, pageIndex: 0 }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Administrators</h1>
        <p className="text-sm text-muted-foreground">
          Platform-level super administrators with root console access.
        </p>
      </div>

      <Card className="border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold">All users</CardTitle>

          <CardDescription>
            {data
              ? `${data.total} ${data.total === 1 ? "user" : "users"}`
              : "Loading..."}
          </CardDescription>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  goToFirstPage();
                }}
                className="h-9 pl-9"
              />
            </div>
            <NativeSelect
              value={institutionId}
              onChange={(e) => {
                setInstitutionId(e.target.value);
                goToFirstPage();
              }}
              className="sm:w-64"
              aria-label="Filter by institution"
            >
              <NativeSelectOption value="">All institutions</NativeSelectOption>
              {institutions?.map((inst) => (
                <NativeSelectOption key={inst.id} value={inst.id}>
                  {inst.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <DataTable
            columns={userColumns}
            data={data?.data ?? EMPTY}
            getRowId={getUserId}
            isLoading={isLoading}
            isError={isError}
            errorMessage="Failed to load users"
            onRetry={() => void refetch()}
            serverPagination={{
              pageIndex: pagination.pageIndex,
              pageSize: pagination.pageSize,
              rowCount: data?.total ?? 0,
              onPaginationChange: setPagination,
            }}
            className={
              isPlaceholderData ? "opacity-60 transition-opacity" : undefined
            }
            emptyState={
              <div className="flex flex-col items-center gap-2 text-center">
                <Users className="size-8 text-muted-foreground/60" />
                <p className="text-sm font-medium">
                  {debouncedSearch || institutionId
                    ? "No users match these filters."
                    : "No users yet"}
                </p>
              </div>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
