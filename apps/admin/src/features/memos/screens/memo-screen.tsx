"use client";

import * as React from "react";
import { useInstitutionMemos } from "../hooks/use-memos";
import type { InstitutionMemo } from "../types/memos.types";
import { MemosTable } from "../components/memo-table";
import { MemoDetailSheet } from "../components/memo-detail-sheet";

const NO_MEMOS: InstitutionMemo[] = [];

export function MemosScreen() {
  const {
    data: memos = NO_MEMOS,
    isLoading,
    isError,
    refetch,
  } = useInstitutionMemos();

  const [selectedMemoId, setSelectedMemoId] = React.useState<string | null>(
    null,
  );

  const selectedMemo = memos.find((m) => m.id === selectedMemoId) ?? null;

  const openMemo = React.useCallback(
    (memo: InstitutionMemo) => setSelectedMemoId(memo.id),
    [],
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Memos</h1>
        <p className="text-sm text-muted-foreground">
          See what has been sent across your institution and who has read it.
        </p>
      </div>

      <MemosTable
        memos={memos}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
        onView={openMemo}
      />

      <MemoDetailSheet
        memo={selectedMemo}
        onClose={() => setSelectedMemoId(null)}
      />
    </div>
  );
}
