import { apiClient } from "@/lib/api-client";
import { InstitutionMemo, MemoStats } from "../types/memos.types";

export async function getInstitutionMemos(): Promise<InstitutionMemo[]> {
  const response = await apiClient.get<InstitutionMemo[]>("/memos/institution");
  return response.data;
}

export async function getMemoStats(memoId: string): Promise<MemoStats> {
  const response = await apiClient.get<MemoStats>(`/memos/${memoId}/stats`);
  return response.data;
}

export async function setMemoArchived(
  memoId: string,
  archived: boolean,
): Promise<{ success: boolean; message: string }> {
  const action = archived ? "archive" : "restore";
  const response = await apiClient.post<{ success: boolean; message: string }>(
    `/memos/${memoId}/${action}`,
  );
  return response.data;
}
