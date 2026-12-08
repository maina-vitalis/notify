import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchDepartments,
  fetchMemos,
  fetchMemoById,
  mapApiMemoToMemo,
  markMemoReadOnServer,
  fetchSentMemos,
  mapSentMemoToMemo,
  updateMemo,
  setMemoArchived,
  fetchMemoStats,
  createDraft,
  updateDraft,
  publishDraft,
  deleteDraft,
  fetchSavedMemos,
  mapSavedMemoToMemo,
  setMemoSaved,
} from "../api/memos.api";
import type {
  ApiInboxMemo,
  ApiMemo,
  DraftInput,
  Memo,
  UpdateMemoInput,
  WorkspaceStats,
} from "../types";

/** Institution memo inbox, mapped to the UI memo shape with read states. */
export function useMemoList() {
  return useQuery({
    queryKey: ["memos"],
    queryFn: fetchMemos,
    select: (data): Memo[] => data.map(mapApiMemoToMemo),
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

/** Sends a read receipt; safe to call repeatedly (server keeps the first read). */
export function useMarkMemoRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => markMemoReadOnServer(id),

    // editing the cached data
    onSuccess(_data, id) {
      queryClient.setQueryData<ApiInboxMemo[]>(["memos"], (old) =>
        old?.map((memo) => (memo.id === id ? { ...memo, isRead: true } : memo)),
      );
    },
  });
}

export function useSentMemos(enabled = true) {
  return useQuery({
    queryKey: ["memos", "sent"],
    queryFn: fetchSentMemos,
    select: (data): Memo[] => data.map((memo) => mapSentMemoToMemo(memo)),
    enabled,
  });
}

export function useUpdateMemo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMemoInput }) =>
      updateMemo(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memos"] });
    },
  });
}

export function useSetMemoArchived() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, archived }: { id: string; archived: boolean }) => {
      return setMemoArchived(id, archived);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memos"] });
    },
  });
}

/** Who has and hasn't read a memo you sent. */
export function useMemoStats(id: string | undefined) {
  return useQuery({
    queryKey: ["memos", id, "stats"],
    queryFn: () => fetchMemoStats(id as string),
    enabled: Boolean(id),
  });
}

export function useCreateDraft() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: DraftInput) => createDraft(input),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memos", "sent"] });
    },
  });
}

export function useUpdateDraft() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<DraftInput> }) =>
      updateDraft(id, input),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memos"] });
    },
  });
}

export function usePublishDraft() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => publishDraft(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memos"] });
    },
  });
}

export function useDeleteDraft() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteDraft(id),
    onSuccess: () => {
      // only the Sent list changes; refetching the deleted memo itself would 404
      queryClient.invalidateQueries({ queryKey: ["memos", "sent"] });
    },
  });
}

/** Memos the signed-in member saved, newest first. */
export function useSavedMemos() {
  return useQuery({
    queryKey: ["memos", "saved"],
    queryFn: fetchSavedMemos,
    select: (data): Memo[] => data.map(mapSavedMemoToMemo),
  });
}

/** Saves or unsaves a memo, flipping the bookmark at once and rolling back on failure. */
export function useToggleSaveMemo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, saved }: { id: string; saved: boolean }) =>
      setMemoSaved(id, saved),

    //flip the icon before the server answers
    async onMutate({ id, saved }) {
      await queryClient.cancelQueries({ queryKey: ["memos", id], exact: true });
      const previous = queryClient.getQueryData<ApiMemo>(["memos", id]);
      queryClient.setQueryData<ApiMemo>(["memos", id], (old) =>
        old ? { ...old, isSaved: saved } : old,
      );

      return { previous };
    },

    onError(_error, { id }, context) {
      queryClient.setQueryData(["memos", id], context?.previous);
    },

    onSettled() {
      queryClient.invalidateQueries({ queryKey: ["memos", "saved"] });
      queryClient.invalidateQueries({ queryKey: ["memos"], exact: true });
    },
  });
}
