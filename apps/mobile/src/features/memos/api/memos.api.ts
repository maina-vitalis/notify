import { mobileApiClient } from "@/lib/api-client";
import { toApiError } from "@/lib/api-error";
import type {
  ApiInboxMemo,
  ApiMemo,
  ApiSavedMemo,
  ApiSentMemo,
  DraftInput,
  Memo,
  MemoDepartment,
  MemoPriority,
  MemoStats,
  UpdateMemoInput,
} from "../types";

/** Fetch all memos targeted at the signed-in member (institution inbox). */
export async function fetchMemos(): Promise<ApiInboxMemo[]> {
  try {
    const res = await mobileApiClient.get<ApiInboxMemo[]>("/memos");
    return res.data;
  } catch (error) {
    throw toApiError(error, "Unable to load memos. Please try again.");
  }
}

/** Fetch the departments of the signed-in member's institution. */
export async function fetchDepartments(): Promise<MemoDepartment[]> {
  try {
    const res = await mobileApiClient.get<MemoDepartment[]>("/departments");
    return res.data;
  } catch (error) {
    throw toApiError(error, "Unable to load departments. Please try again.");
  }
}

/** Fetch a single memo by id for the detail screen. */
export async function fetchMemoById(id: string): Promise<ApiMemo> {
  try {
    const res = await mobileApiClient.get<ApiMemo>(`/memos/${id}`);
    return res.data;
  } catch (error) {
    throw toApiError(
      error,
      "Unable to load this memo. It may have been removed.",
    );
  }
}

export async function markMemoReadOnServer(id: string) {
  try {
    await mobileApiClient.post(`/memos/${id}/read`);
  } catch (error: unknown) {
    throw toApiError(error, "Unable to record that this memo was read.");
  }
}

export async function fetchSentMemos() {
  try {
    const res = await mobileApiClient.get<ApiSentMemo[]>("/memos/sent");
    return res.data;
  } catch (error: unknown) {
    throw toApiError(
      error,
      "Unable to load your sent memos. Please try again.",
    );
  }
}

export async function updateMemo(memoId: string, input: UpdateMemoInput) {
  try {
    const res = await mobileApiClient.patch<{ memo: ApiMemo }>(
      `/memos/${memoId}`,
      input,
    );

    return res.data.memo;
  } catch (error: unknown) {
    throw toApiError(error, "Unable to save your changes. Please try again.");
  }
}

/** Archive (hide from recipients) or restore one of your memos. */
export async function setMemoArchived(
  id: string,
  archived: boolean,
): Promise<ApiMemo> {
  try {
    const action = archived ? "archive" : "restore";
    const res = await mobileApiClient.post<{ memo: ApiMemo }>(
      `/memos/${id}/${action}`,
    );
    return res.data.memo;
  } catch (error) {
    throw toApiError(
      error,
      archived
        ? "Unable to archive this memo. Please try again."
        : "Unable to restore this memo. Please try again.",
    );
  }
}

/** Fetch read statistics for a memo you sent. */
export async function fetchMemoStats(id: string): Promise<MemoStats> {
  try {
    const res = await mobileApiClient.get<MemoStats>(`/memos/${id}/stats`);
    return res.data;
  } catch (error: unknown) {
    throw toApiError(
      error,
      "Unable to load read statistics. Please try again.",
    );
  }
}

/** Save a new draft (only the title is required). */
export async function createDraft(input: DraftInput): Promise<ApiMemo> {
  try {
    const res = await mobileApiClient.post<{ memo: ApiMemo }>(
      "/memos/drafts",
      input,
    );

    return res.data.memo;
  } catch (error: unknown) {
    throw toApiError(error, "Unable to save your draft. Please try again.");
  }
}

/** Update a draft, including its audience. */
export async function updateDraft(
  id: string,
  input: Partial<DraftInput>,
): Promise<ApiMemo> {
  try {
    const res = await mobileApiClient.patch<{ memo: ApiMemo }>(
      `/memos/drafts/${id}`,
      input,
    );
    return res.data.memo;
  } catch (error: unknown) {
    throw toApiError(error, "Unable to save your draft. Please try again.");
  }
}

/** Send a draft to its audience. */
export async function publishDraft(id: string): Promise<ApiMemo> {
  try {
    const res = await mobileApiClient.post<{ memo: ApiMemo }>(
      `/memos/${id}/publish`,
    );
    return res.data.memo;
  } catch (error: unknown) {
    throw toApiError(error, "Unable to publish this draft. Please try again.");
  }
}

/** Permanently delete a draft. */
export async function deleteDraft(id: string): Promise<void> {
  try {
    await mobileApiClient.delete(`/memos/${id}`);
  } catch (error: unknown) {
    throw toApiError(error, "Unable to delete this draft. Please try again.");
  }
}

/** Fetch the memos the signed-in member has saved, newest first. */
export async function fetchSavedMemos(): Promise<ApiSavedMemo[]> {
  try {
    const res = await mobileApiClient.get<ApiSavedMemo[]>("/memos/saved");
    return res.data;
  } catch (error) {
    throw toApiError(
      error,
      "Unable to load your saved memos. Please try again.",
    );
  }
}

/** Save (bookmark) or unsave a memo. */
export async function setMemoSaved(id: string, saved: boolean): Promise<void> {
  try {
    if (saved) await mobileApiClient.put(`/memos/${id}/save`);
    else await mobileApiClient.delete(`/memos/${id}/save`);
  } catch (error: unknown) {
    throw toApiError(
      error,
      saved
        ? "Unable to save this memo. Please try again."
        : "Unable to remove this memo from Saved. Please try again.",
    );
  }
}

const EXCERPT_LENGTH = 140;

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "??";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "";
  return (first + last).toUpperCase() || "??";
}

function truncate(text: string, maxLength = EXCERPT_LENGTH): string {
  const singleSpaced = text.replace(/\s+/g, " ").trim();
  if (singleSpaced.length <= maxLength) return singleSpaced;
  return `${singleSpaced.slice(0, maxLength).trimEnd()}...`;
}

export function formatMemoDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

  const dayMs = 24 * 60 * 60 * 1000;
  const diffInDays = Math.round((startOfDay(now) - startOfDay(date)) / dayMs);

  const time = date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (diffInDays === 0) return `Today, ${time}`;
  if (diffInDays === 1) return "Yesterday";
  if (date.getFullYear() === now.getFullYear()) {
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  }
  return date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function mapPriority(priority: ApiMemo["priority"]): MemoPriority {
  switch (priority) {
    case "urgent":
      return "urgent";
    case "low":
      return "low";
    default:
      return "standard";
  }
}

/** Map the API memo shape to the UI memo shape used by cards and screens. */
/** Fields shared by every list (inbox and sent). */
function mapBaseMemo(apiMemo: ApiMemo): Memo {
  const authorName = apiMemo.author?.name ?? "Unknown sender";

  return {
    id: apiMemo.id,
    title: apiMemo.title,
    excerpt: truncate(apiMemo.content),
    priority: mapPriority(apiMemo.priority),
    author: {
      name: authorName,
      initials: getInitials(authorName),
    },
    date: formatMemoDate(apiMemo.createdAt),
    createdAt: apiMemo.createdAt,
    isEdited: apiMemo.editedAt !== null,
  };
}

/** Inbox item → UI memo, with the unread dot. */
export function mapApiMemoToMemo(apiMemo: ApiInboxMemo): Memo {
  return { ...mapBaseMemo(apiMemo), isUnread: !apiMemo.isRead };
}

/** Sent item → UI memo, with read count and status. */
export function mapSentMemoToMemo(apiMemo: ApiSentMemo): Memo {
  return {
    ...mapBaseMemo(apiMemo),
    readCount: apiMemo.readCount,
    status: apiMemo.status,
  };
}

/** Saved item → UI memo, keeping when it was saved for grouping. */
export function mapSavedMemoToMemo(apiMemo: ApiSavedMemo): Memo {
  return { ...mapApiMemoToMemo(apiMemo), savedAt: apiMemo.savedAt };
}
