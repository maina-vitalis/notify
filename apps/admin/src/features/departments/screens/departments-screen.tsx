"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useCreateDepartment,
  useDeleteDepartment,
  useDepartments,
  useUpdateDepartment,
} from "../hooks/use-departments";
import { DepartmentsTable } from "../components/departments-table";
import { DepartmentFormDialog } from "../components/department-form-dialog";
import { DeleteDepartmentDialog } from "../components/delete-department-dialog";
import type { DepartmentSchemaType } from "../schemas/department.schema";
import type { Department } from "../types/departments.types";

// Stable fallback so the table doesn't rebuild its rows every render
const NO_DEPARTMENTS: Department[] = [];

type Notification = {
  type: "success" | "error";
  message: string;
} | null;

export function DepartmentsScreen() {
  const {
    data: departments = NO_DEPARTMENTS,
    isLoading,
    isError,
    refetch,
  } = useDepartments();

  const createMutation = useCreateDepartment();
  const updateMutation = useUpdateDepartment();
  const deleteMutation = useDeleteDepartment();

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingDepartment, setEditingDepartment] =
    React.useState<Department | null>(null);
  const [deletingDepartment, setDeletingDepartment] =
    React.useState<Department | null>(null);
  const [notification, setNotification] = React.useState<Notification>(null);

  const notify = (next: NonNullable<Notification>) => {
    setNotification(next);
    setTimeout(() => setNotification(null), 4000);
  };

  const openCreate = () => {
    setEditingDepartment(null);
    setIsFormOpen(true);
  };

  const openEdit = React.useCallback((department: Department) => {
    setEditingDepartment(department);
    setIsFormOpen(true);
  }, []);

  // Errors are rethrown so the dialog can show them next to the form
  const handleSubmit = async (values: DepartmentSchemaType) => {
    if (editingDepartment) {
      await updateMutation.mutateAsync({
        departmentId: editingDepartment.id,
        payload: values,
      });
      notify({ type: "success", message: `${values.name} updated` });
    } else {
      await createMutation.mutateAsync(values);
      notify({ type: "success", message: `${values.name} created` });
    }
  };

  const handleDelete = async () => {
    if (!deletingDepartment) return;
    try {
      await deleteMutation.mutateAsync(deletingDepartment.id);
      notify({
        type: "success",
        message: `${deletingDepartment.name} deleted`,
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      notify({
        type: "error",
        message:
          err?.response?.data?.message || "Failed to delete the department.",
      });
    } finally {
      setDeletingDepartment(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Departments</h1>
          <p className="text-sm text-muted-foreground">
            Organise members into departments and target memos to them.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus />
          New Department
        </Button>
      </div>

      {notification && (
        <div
          className={`flex items-center gap-3 p-4 rounded-xl text-sm transition-all ${
            notification.type === "success"
              ? "bg-emerald-50 text-emerald-900 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800"
              : "bg-destructive/10 text-destructive border border-destructive/20"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle2 className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertCircle className="size-5 shrink-0 text-destructive" />
          )}
          <span className="font-medium">{notification.message}</span>
        </div>
      )}

      <DepartmentsTable
        departments={departments}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
        onEdit={openEdit}
        onDelete={setDeletingDepartment}
      />

      <DepartmentFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        department={editingDepartment}
        onSubmit={handleSubmit}
      />

      <DeleteDepartmentDialog
        department={deletingDepartment}
        isDeleting={deleteMutation.isPending}
        onOpenChange={(open) => !open && setDeletingDepartment(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
