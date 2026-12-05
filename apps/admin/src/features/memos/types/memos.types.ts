export type MemoPriority = "low" | "standard" | "urgent";
export type MemoStatus = "draft" | "published" | "archived";

/** One row of GET /memos/institution */
export interface InstitutionMemo {
  id: string;
  institutionId: string;
  title: string;
  content: string;
  priority: MemoPriority;
  status: MemoStatus;
  authorId: string;
  author: { name: string } | null;
  senderRoleSnapShot: string;
  targetScope: string;
  targetRoles: string[];
  targetDepartmentIds: string[];
  createdAt: string;
  updatedAt: string;
  editedAt: string | null;
  readCount: number;
  audienceCount: number;
}

/** GET /memos/:id/stats */
export interface MemoStats {
  memoId: string;
  audienceCount: number;
  readCount: number;
  readers: { memberId: string; name: string; role: string; readAt: string }[];
  notRead: { memberId: string; name: string; role: string }[];
}
