import { useDepartments } from "@/features/departments";
import { useMemoStats, useSetMemoArchived } from "../hooks/use-memos";
import { InstitutionMemo } from "../types/memos.types";
import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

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
import { isAxiosError } from "axios";

import { Badge } from "@/components/ui/badge";
import { formatDate, formatRole } from "./memo-columns";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MemoDetailSheetProps {
  memo: InstitutionMemo | null;
  onClose: () => void;
}

export function MemoDetailSheet({ memo, onClose }: MemoDetailSheetProps) {
  return (
    <Sheet open={Boolean(memo)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="data-[side=right]:sm:max-w-xl">
        {memo && <MemoDetailBody key={memo.id} memo={memo} />}
      </SheetContent>
    </Sheet>
  );
}

function MemoDetailBody({ memo }: { memo: InstitutionMemo }) {
  const stats = useMemoStats(memo.id);
  const setArchived = useSetMemoArchived();
  const { data: departments = [] } = useDepartments();
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const isArchived = memo.status === "archived";

  const departmentNames = memo.targetDepartmentIds
    .map((id) => departments.find((d) => d.id === id)?.name)
    .filter(Boolean)
    .join(", ");

  const toggleArchived = () => {
    setArchived.mutate(
      { memoId: memo.id, archived: !isArchived },
      { onSettled: () => setConfirmOpen(false) },
    );
  };

  return (
    <>
      <SheetHeader className="border-b border-border">
        <div className="flex flex-wrap items-center gap-2">
          {isArchived ? (
            <Badge variant="secondary">Archived</Badge>
          ) : (
            <Badge variant="outline">Published</Badge>
          )}
          {memo.priority === "urgent" && (
            <Badge variant="destructive">Urgent</Badge>
          )}
        </div>
        <SheetTitle className="text-lg">{memo.title}</SheetTitle>
        <SheetDescription>
          {memo.author?.name ?? "Unknown"} ·{" "}
          {formatRole(memo.senderRoleSnapShot)} · {formatDate(memo.createdAt)}
          {memo.editedAt ? " · Edited" : ""}
        </SheetDescription>
      </SheetHeader>

      <div className="flex-1 overflow-y-auto px-4 space-y-6">
        {/* Audience */}
        <section className="space-y-1 text-sm">
          <p>
            <span className="text-muted-foreground">Sent to: </span>
            {memo.targetRoles.map(formatRole).join(", ")}
          </p>
          <p>
            <span className="text-muted-foreground">Departments: </span>
            {departmentNames || "Whole institution"}
          </p>
        </section>

        {/* Content */}
        <section className="rounded-lg border border-border bg-muted/30 p-4">
          <p className="whitespace-pre-wrap text-sm leading-relaxed">
            {memo.content}
          </p>
        </section>

        {/* Read receipts */}
        <section className="space-y-4">
          {stats.isLoading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Loading read receipts…
            </div>
          ) : stats.isError || !stats.data ? (
            <p className="text-sm text-destructive">
              Couldn&rsquo;t load read receipts.
            </p>
          ) : (
            <>
              <PeopleList
                title={`Read (${stats.data.readCount} of ${stats.data.audienceCount})`}
                empty="Nobody has opened this memo yet."
                people={stats.data.readers.map((r) => ({
                  id: r.memberId,
                  name: r.name,
                  detail: `${formatRole(r.role)} · ${new Date(r.readAt).toLocaleString()}`,
                }))}
              />
              <PeopleList
                title={`Not read yet (${stats.data.notRead.length})`}
                empty="Everyone in the audience has read it."
                people={stats.data.notRead.map((m) => ({
                  id: m.memberId,
                  name: m.name,
                  detail: formatRole(m.role),
                }))}
              />
            </>
          )}
        </section>
      </div>

      <SheetFooter className="border-t border-border">
        {setArchived.error && (
          <p className="text-sm text-destructive">
            {isAxiosError(setArchived.error)
              ? (setArchived.error.response?.data?.message ??
                "Something went wrong.")
              : "Something went wrong."}
          </p>
        )}
        <Button
          variant="outline"
          disabled={setArchived.isPending}
          onClick={() => (isArchived ? toggleArchived() : setConfirmOpen(true))}
        >
          {setArchived.isPending && <Loader2 className="size-4 animate-spin" />}
          {isArchived ? "Restore memo" : "Archive memo"}
        </Button>
      </SheetFooter>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Archive &ldquo;{memo.title}&rdquo;?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Recipients will no longer see it in their inbox. Read receipts are
              kept, and you can restore it at any time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={setArchived.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={toggleArchived}
              disabled={setArchived.isPending}
            >
              {setArchived.isPending && (
                <Loader2 className="size-4 animate-spin" />
              )}
              Archive
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function PeopleList({
  title,
  empty,
  people,
}: {
  title: string;
  empty: string;
  people: { id: string; name: string; detail: string }[];
}) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">{title}</h3>
      {people.length === 0 ? (
        <p className="text-xs text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {people.map((p) => (
            <li key={p.id} className="px-3 py-2">
              <p className="text-sm">{p.name}</p>
              <p className="text-xs text-muted-foreground">{p.detail}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
