"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useDepartments } from "@/features/departments/hooks/use-departments";
import { useSetMemberDepartments } from "../hooks/use-members";
import type { InstitutionMember } from "../types/members.types";

interface MemberDepartmentsDialogProps {
  member: InstitutionMember | null;
  onOpenChange: (open: boolean) => void;
  onSaved: (member: InstitutionMember) => void;
}

export function MemberDepartmentsDialog({
  member,
  onOpenChange,
  onSaved,
}: MemberDepartmentsDialogProps) {
  return (
    <Dialog open={Boolean(member)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {/* Keyed so the selection starts from each member's current departments */}
        {member ? (
          <MemberDepartmentsForm
            key={member.id}
            member={member}
            onOpenChange={onOpenChange}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function MemberDepartmentsForm({
  member,
  onOpenChange,
  onSaved,
}: MemberDepartmentsDialogProps & { member: InstitutionMember }) {
  const { data: departments = [], isLoading } = useDepartments();
  const setDepartmentsMutation = useSetMemberDepartments();

  const [selectedIds, setSelectedIds] = React.useState<string[]>(
    () => member.departments?.map((d) => d.id) ?? [],
  );
  const [error, setError] = React.useState<string | null>(null);

  const toggleDepartment = (departmentId: string, checked: boolean) => {
    setSelectedIds((prev) =>
      checked
        ? [...prev, departmentId]
        : prev.filter((id) => id !== departmentId),
    );
  };

  const handleSave = async () => {
    setError(null);
    try {
      await setDepartmentsMutation.mutateAsync({
        memberId: member.id,
        departmentIds: selectedIds,
      });
      onSaved(member);
      onOpenChange(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to update departments.");
    }
  };

  const isSaving = setDepartmentsMutation.isPending;

  return (
    <>
      <DialogHeader>
        <DialogTitle>Departments</DialogTitle>
        <DialogDescription>
          Choose the departments {member.user?.name || "this member"} belongs
          to. They receive memos targeted at any of them.
        </DialogDescription>
      </DialogHeader>

      {error ? (
        <Alert variant="destructive">
          <AlertDescription className="text-sm">{error}</AlertDescription>
        </Alert>
      ) : null}

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </div>
      ) : departments.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No departments yet.{" "}
          <Link
            href="/dashboard/departments"
            className="font-medium text-primary underline-offset-2 hover:underline"
          >
            Create one first
          </Link>
          .
        </p>
      ) : (
        <div className="max-h-72 overflow-y-auto space-y-1 -mx-1 px-1">
          {departments.map((d) => {
            const checked = selectedIds.includes(d.id);
            return (
              <label
                key={d.id}
                className="flex items-center gap-3 rounded-lg px-2.5 py-2 hover:bg-muted/50 cursor-pointer"
              >
                <Checkbox
                  checked={checked}
                  disabled={isSaving}
                  onCheckedChange={(value) =>
                    toggleDepartment(d.id, value === true)
                  }
                />
                <span className="flex-1 text-sm font-medium text-foreground">
                  {d.name}
                </span>
                <span className="font-mono text-[10px] font-semibold uppercase text-muted-foreground">
                  {d.code}
                </span>
              </label>
            );
          })}
        </div>
      )}

      <DialogFooter>
        <Button
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          disabled={isSaving || departments.length === 0}
        >
          {isSaving && <Loader2 className="size-4 animate-spin" />}
          Save
        </Button>
      </DialogFooter>
    </>
  );
}
