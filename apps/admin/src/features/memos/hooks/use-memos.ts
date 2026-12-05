import { useAdminAuthStore } from "@/lib/stores/auth-store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getInstitutionMemos,
  getMemoStats,
  setMemoArchived,
} from "../api/memo.api";

export function useInstitutionMemos() {
  const isAuthenticated = useAdminAuthStore((s) => s.isAuthenticated);

  return useQuery({
    queryKey: ["memos", "institution"],
    queryFn: getInstitutionMemos,
    enabled: isAuthenticated,
  });
}

export function useMemoStats(memoId: string | null) {
  return useQuery({
    queryKey: ["memos", memoId, "stats"],
    queryFn: () => getMemoStats(memoId!),
    enabled: !!memoId,
  });
}

export function useSetMemoArchived() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ memoId, archived }: { memoId: string; archived: boolean }) =>
      setMemoArchived(memoId, archived),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memos"] });
    },
  });
}
