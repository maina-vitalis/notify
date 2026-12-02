"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  departmentSchema,
  type DepartmentSchemaType,
} from "../schemas/department.schema";
import type { Department } from "../types/departments.types";

interface DepartmentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When set the dialog edits this department, otherwise it creates one */
  department?: Department | null;
  onSubmit: (values: DepartmentSchemaType) => Promise<void>;
}

export function DepartmentFormDialog({
  open,
  onOpenChange,
  department,
  onSubmit,
}: DepartmentFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {/* Keyed so the form starts fresh for every department it opens with */}
        <DepartmentForm
          key={department?.id ?? "new"}
          department={department}
          onOpenChange={onOpenChange}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}

function DepartmentForm({
  department,
  onOpenChange,
  onSubmit,
}: Omit<DepartmentFormDialogProps, "open">) {
  const isEditing = Boolean(department);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DepartmentSchemaType>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: department?.name ?? "",
      code: department?.code ?? "",
    },
  });

  const handleFormSubmit = async (values: DepartmentSchemaType) => {
    setSubmitError(null);
    try {
      await onSubmit({ ...values, code: values.code.toUpperCase() });
      onOpenChange(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message || "Failed to save the department.",
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <DialogHeader>
        <DialogTitle>
          {isEditing ? "Edit Department" : "New Department"}
        </DialogTitle>
        <DialogDescription>
          {isEditing
            ? "Update the department name or code."
            : "Members pick a department when they register on the mobile app."}
        </DialogDescription>
      </DialogHeader>

      {submitError ? (
        <Alert variant="destructive">
          <AlertDescription className="text-sm">{submitError}</AlertDescription>
        </Alert>
      ) : null}

      <FieldGroup>
        <Field data-invalid={!!errors.name}>
          <FieldLabel
            htmlFor="department-name"
            className="text-sm font-semibold"
          >
            Department Name
          </FieldLabel>
          <Input
            id="department-name"
            placeholder="Information & Communication Technology"
            disabled={isSubmitting}
            autoFocus
            className="h-10"
            aria-invalid={!!errors.name}
            {...register("name")}
          />
          <FieldError>{errors.name?.message}</FieldError>
        </Field>

        <Field data-invalid={!!errors.code}>
          <FieldLabel
            htmlFor="department-code"
            className="text-sm font-semibold"
          >
            Short Code
          </FieldLabel>
          <Input
            id="department-code"
            placeholder="ICT"
            disabled={isSubmitting}
            className="h-10 font-mono uppercase"
            aria-invalid={!!errors.code}
            {...register("code")}
          />
          <FieldDescription>
            Unique within your institution, e.g. ICT or MECH-ENG.
          </FieldDescription>
          <FieldError>{errors.code?.message}</FieldError>
        </Field>
      </FieldGroup>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {isEditing ? "Save Changes" : "Create Department"}
        </Button>
      </DialogFooter>
    </form>
  );
}
