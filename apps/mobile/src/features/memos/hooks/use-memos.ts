import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  fetchDepartments,
  fetchMemos,
  fetchMemoById,
  mapApiMemoToMemo,
} from "../api/memos.api";
import type { Memo, WorkspaceStats } from "../types";
import { useMemoReadStore } from "@/lib/zustand-store/memo-read-store";

/** Institution memo inbox, mapped to the UI memo shape with read states. */
export function useMemoList() {
  const readMemoIds = useMemoReadStore((s) => s.readMemoIds);

  return useQuery({
    queryKey: ["memos"],
    queryFn: fetchMemos,
    select: (data): Memo[] =>
      data.map((apiMemo) => mapApiMemoToMemo(apiMemo, new Set(readMemoIds))),
  });
}

export function useMemoListStats(memos: Memo[]): WorkspaceStats {
  return useMemo(() => {
    return {
      totalCount: memos.length,
      unreadCount: memos.filter((memo) => memo.isUnread).length,
      needSignCount: memos.filter(
        (memo) => memo.requiresSignature && !memo.isSigned,
      ).length,
    };
  }, [memos]);
}

/** Single memo (raw API shape, full content) for the detail screen. */
export function useMemoDetail(id: string | undefined) {
  return useQuery({
    queryKey: ["memos", id],
    queryFn: () => fetchMemoById(id as string),
    enabled: Boolean(id),
  });
}

/** Institution departments, for targeting memos. */
export function useDepartments(enabled = true) {
  return useQuery({
    queryKey: ["departments"],
    queryFn: fetchDepartments,
    enabled,
  });
}
