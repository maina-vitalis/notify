"use client";

import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useUpdateInstitutionStatus } from "../hooks/use-institutions";
import type {
  InstitutionRow,
  SettableInstitutionStatus,
} from "../types/institution.types";
import { STATUS_ACTION_LABELS } from "./institution-columns";

export interface StatusChange {
  institution: InstitutionRow;
  status: SettableInstitutionStatus;
}

const CONSEQUENCES: Record<SettableInstitutionStatus, string> = {
  active: "Its members will be able to sign in and use Notify again.",
  suspended:
    "Every member is signed out immediately and can't sign in until you reactivate it. Nothing is deleted.",
  closed:
    "Every member is signed out immediately and the institution is shut down. Nothing is deleted, and you can reactivate it later.",
};

/** Confirms a status change; stays open with the error if the request fails. */
export function ChangeStatusDialog({
  change,
  onClose,
}: {
  change: StatusChange | null;
  onClose: () => void;
}) {
  const { mutate, isPending, error, reset } = useUpdateInstitutionStatus();

  const close = () => {
    reset();
    onClose();
  };

  const confirm = () => {
    if (!change) return;
    mutate(
      { id: change.institution.id, status: change.status },
      { onSuccess: close },
    );
  };

  const label = change ? STATUS_ACTION_LABELS[change.status] : "";

  return (
    <AlertDialog
      open={change !== null}
      onOpenChange={(open) => {
        if (!open && !isPending) close();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {label} {change?.institution.name}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {change ? CONSEQUENCES[change.status] : null}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error ? (
          <p className="text-sm text-destructive">{error.message}</p>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant={change?.status === "active" ? "default" : "destructive"}
            onClick={confirm}
            disabled={isPending}
          >
            {isPending && <Loader2 className="size-4 animate-spin" />}
            {label}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
