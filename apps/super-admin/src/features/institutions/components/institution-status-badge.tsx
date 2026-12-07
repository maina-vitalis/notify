import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import type { InstitutionStatus } from "../types/institution.types";

const STATUS_STYLES: Record<InstitutionStatus, string> = {
  active:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  pending:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  suspended: "border-destructive/30 bg-destructive/10 text-destructive",
  closed: "border-border bg-muted text-muted-foreground",
};

/** Coloured pill for an institution's lifecycle status. */
export function InstitutionStatusBadge({
  status,
}: {
  status: InstitutionStatus;
}) {
  return (
    <Badge variant="outline" className={cn("capitalize", STATUS_STYLES[status])}>
      {status}
    </Badge>
  );
}
