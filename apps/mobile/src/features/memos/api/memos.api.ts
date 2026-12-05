import { mobileApiClient } from "@/lib/api-client";
import type {
  ApiInboxMemo,
  ApiMemo,
  ApiSentMemo,
  DraftInput,
  Memo,
  MemoDepartment,
  MemoPriority,
  MemoStats,
  UpdateMemoInput,
} from "../types";

export class MemosApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "MemosApiError";
    this.status = status;
  }
}

function toMessage(error: unknown, fallback: string) {
  const err = error as {
    response?: { status?: number; data?: { message?: string } };
    message?: string;
  };

  return {
    message: err?.response?.data?.message || err?.message || fallback,
    status: err?.response?.status,
  };
}

/** Fetch all memos targeted at the signed-in member (institution inbox). */
export async function fetchMemos(): Promise<ApiInboxMemo[]> {
  try {
    const res = await mobileApiClient.get<ApiInboxMemo[]>("/memos");
    return res.data;
  } catch (error) {
    const { message, status } = toMessage(
      error,
      "Unable to load memos. Please try again.",
    );
    throw new MemosApiError(message, status);
  }
}

/** Fetch the departments of the signed-in member's institution. */
export async function fetchDepartments(): Promise<MemoDepartment[]> {
  try {
    const res = await mobileApiClient.get<MemoDepartment[]>("/departments");
    return res.data;
  } catch (error) {
    const { message, status } = toMessage(
      error,
      "Unable to load departments. Please try again.",
    );
    throw new MemosApiError(message, status);
  }
}

/** Fetch a single memo by id for the detail screen. */
export async function fetchMemoById(id: string): Promise<ApiMemo> {
  try {
    const res = await mobileApiClient.get<ApiMemo>(`/memos/${id}`);
    return res.data;
  } catch (error) {
    const { message, status } = toMessage(
      error,
      "Unable to load this memo. It may have been removed.",
    );
    throw new MemosApiError(message, status);
  }
}

export async function markMemoReadOnServer(id: string) {
  try {
    await mobileApiClient.post(`/memos/${id}/read`);
  } catch (error: unknown) {
    const { message, status } = toMessage(
      error,
      "Unable to record that this memo was read.",
    );
    throw new MemosApiError(message, status);
  }
}

export async function fetchSentMemos() {
  try {
    const res = await mobileApiClient.get<ApiSentMemo[]>("/memos/sent");
    return res.data;
  } catch (error: unknown) {
    const { message, status } = toMessage(
      error,
      "Unable to load your sent memos. Please try again.",
    );
    throw new MemosApiError(message, status);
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
    const { message, status } = toMessage(
      error,
      "Unable to save your changes. Please try again.",
    );

    throw new MemosApiError(message, status);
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
    const { message, status } = toMessage(
      error,
      archived
        ? "Unable to archive this memo. Please try again."
        : "Unable to restore this memo. Please try again.",
    );
    throw new MemosApiError(message, status);
  }
}

/** Fetch read statistics for a memo you sent. */
export async function fetchMemoStats(id: string): Promise<MemoStats> {
  try {
    const res = await mobileApiClient.get<MemoStats>(`/memos/${id}/stats`);
    return res.data;
  } catch (error: unknown) {
    const { message, status } = toMessage(
      error,
      "Unable to load read statistics. Please try again.",
    );
    throw new MemosApiError(message, status);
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
    const { message, status } = toMessage(
      error,
      "Unable to save your draft. Please try again.",
    );
    throw new MemosApiError(message, status);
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
    const { message, status } = toMessage(
      error,
      "Unable to save your draft. Please try again.",
    );
    throw new MemosApiError(message, status);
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
    const { message, status } = toMessage(
      error,
      "Unable to publish this draft. Please try again.",
    );
    throw new MemosApiError(message, status);
  }
}

/** Permanently delete a draft. */
export async function deleteDraft(id: string): Promise<void> {
  try {
    await mobileApiClient.delete(`/memos/${id}`);
  } catch (error: unknown) {
    const { message, status } = toMessage(
      error,
      "Unable to delete this draft. Please try again.",
    );
    throw new MemosApiError(message, status);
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
