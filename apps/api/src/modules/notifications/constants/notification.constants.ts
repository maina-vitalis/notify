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
}

export interface CheckReceiptsJobData {
  memoId: string;
  ticketIds: string[];
}
