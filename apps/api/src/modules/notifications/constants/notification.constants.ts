export const NOTIFICATIONS_QUEUE = 'notifications';

export const NOTIFICATION_JOBS = {
  DISPATCH_MEMO: 'dispatch-memo',
  CHECK_RECEIPTS: 'check-receipts',
} as const;

export interface DispatchMemoJobData {
  institutionId: string;
  memoId: string;
  title: string;
  senderName: string;
  targetRoles: string[];
  // empty means every member with a target role, institution-wide
  targetDepartmentIds: string[];
  // optional: jobs queued before urgent-only existed don't carry it
  priority?: 'low' | 'standard' | 'urgent';
}

export interface CheckReceiptsJobData {
  memoId: string;
  ticketIds: string[];
}
