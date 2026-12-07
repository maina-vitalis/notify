"use client";

import * as React from "react";
import { Building2, Plus, Search } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  ChangeStatusDialog,
  type StatusChange,
} from "../components/change-status-dialog";
import { getInstitutionColumns } from "../components/institution-columns";
import { ProvisionInstitutionSheet } from "../components/provision-institution-sheet";
import { useInstitutions } from "../hooks/use-institutions";
import type { InstitutionRow } from "../types/institution.types";

const EMPTY: InstitutionRow[] = [];
const getInstitutionId = (row: InstitutionRow) => row.id;

export function InstitutionsScreen() {
  const { data = EMPTY, isLoading, isError, refetch } = useInstitutions();
  const [search, setSearch] = React.useState("");
  const [provisionOpen, setProvisionOpen] = React.useState(false);
  const [pendingChange, setPendingChange] =
    React.useState<StatusChange | null>(null);

  const columns = React.useMemo(
    () =>
      getInstitutionColumns({
        onChangeStatus: (institution, status) =>
          setPendingChange({ institution, status }),
      }),
    [],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Institutions</h1>
          <p className="text-sm text-muted-foreground">
            Onboard TVET institutions and control their access to Notify.
          </p>
        </div>
        <Button onClick={() => setProvisionOpen(true)}>
          <Plus className="size-4" />
          Provision institution
        </Button>
      </div>

      <Card className="border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Registered institutions
          </CardTitle>
          <CardDescription>
            Suspending or closing an institution signs out all of its members.
          </CardDescription>
          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, code or admin email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 pl-9"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            data={data}
            getRowId={getInstitutionId}
            globalFilter={search}
            isLoading={isLoading}
            isError={isError}
            errorMessage="Failed to load institutions"
            onRetry={() => void refetch()}
            emptyState={
              <div className="flex flex-col items-center gap-2 text-center">
                <Building2 className="size-8 text-muted-foreground/60" />
                <p className="text-sm font-medium">
                  {search
                    ? `No institutions match "${search}".`
                    : "No institutions yet"}
                </p>
                {search ? null : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setProvisionOpen(true)}
                  >
                    <Plus className="size-3.5" />
                    Provision the first one
                  </Button>
                )}
              </div>
            }
          />
        </CardContent>
      </Card>

      <ProvisionInstitutionSheet
        open={provisionOpen}
        onOpenChange={setProvisionOpen}
      />
      <ChangeStatusDialog
        change={pendingChange}
        onClose={() => setPendingChange(null)}
      />
    </div>
  );
}
