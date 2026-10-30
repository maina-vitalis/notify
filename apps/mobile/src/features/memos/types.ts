export type MemoPriority = "critical" | "routine" | "urgent";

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

