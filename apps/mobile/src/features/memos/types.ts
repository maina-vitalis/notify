export type MemoPriority = "urgent" | "standard" | "low";

export interface MemoAuthor {
  name: string;
  initials: string;
  department?: string;
}

export interface MemoAttachment {
  name: string;
  size: string;
  type?: string;
}

export interface Memo {
  id: string;
  title: string;
  excerpt: string;
  priority: MemoPriority;
  category?: string;
  author: MemoAuthor;
  date: string;
  /** Raw ISO timestamp from the API, used for date labels and sorting */
  createdAt?: string;
  requiresSignature?: boolean;
  isSigned?: boolean;
  attachment?: MemoAttachment;
  isUnread?: boolean;
  savedAt?: string;
  readCount?: number;
  status?: ApiMemo["status"];
  isEdited?: boolean;
}

export interface WorkspaceStats {
  unreadCount: number;
  needSignCount: number;
  totalCount: number;
}

/**
 * Raw memo shape returned by the API (`GET /memos`, `GET /memos/:id`).
 * Mirrors the Drizzle memo table plus the author name relation.
 */
export interface ApiMemo {
  id: string;
  institutionId: string;
  title: string;
  content: string;
  priority: "low" | "standard" | "urgent";
  status: "draft" | "published" | "archived";
  authorId: string;
  senderRoleSnapShot: string;
  targetScope: "all" | "role" | "department" | "intersection";
  targetRoles: string[];
  targetDepartmentIds: string[];
  createdAt: string;
  updatedAt: string;
  editedAt: string | null;
  author: { name: string } | null;
  isSaved?: boolean;
}

/** Inbox item (`GET /memos`): a memo plus the signed-in member's read state. */
export interface ApiInboxMemo extends ApiMemo {
  isRead: boolean;
}

/** Sent item (`GET /memos/sent`): one of my memos plus how many have read it. */
export interface ApiSentMemo extends ApiMemo {
  readCount: number;
}

/** Saved item (`GET /memos/saved`): an inbox memo plus when it was saved. */
export interface ApiSavedMemo extends ApiInboxMemo {
  savedAt: string;
}

/** Department a memo can be targeted at (`GET /departments`). */
export interface MemoDepartment {
  id: string;
  name: string;
  code: string;
}

/** Fields a sender may change after publishing (`PATCH /memos/:id`). */
export interface UpdateMemoInput {
  title?: string;
  content?: string;
  priority?: MemoPriority;
}

/** A member in a memo's audience (`GET /memos/:id/stats`). */
export interface MemoAudienceMember {
  memberId: string;
  name: string;
  role: string;
}

/** Who has and hasn't read one of my memos. */
export interface MemoStats {
  memoId: string;
  audienceCount: number;
  readCount: number;
  readers: (MemoAudienceMember & { readAt: string })[];
  notRead: MemoAudienceMember[];
}

/** A draft's editable fields (`POST /memos/drafts`, `PATCH /memos/drafts/:id`). */
export interface DraftInput {
  title: string;
  content?: string;
  priority?: MemoPriority;
  targetRoles?: string[];
  targetDepartmentIds?: string[];
}
