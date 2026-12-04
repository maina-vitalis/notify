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
  /** Raw ISO timestamp from the API, used for grouping in history */
  createdAt?: string;
  requiresSignature?: boolean;
  isSigned?: boolean;
  attachment?: MemoAttachment;
  isUnread?: boolean;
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
  author: { name: string } | null;
}

/** Inbox item (`GET /memos`): a memo plus the signed-in member's read state. */
export interface ApiInboxMemo extends ApiMemo {
  isRead: boolean;
}

/** Department a memo can be targeted at (`GET /departments`). */
export interface MemoDepartment {
  id: string;
  name: string;
  code: string;
}
