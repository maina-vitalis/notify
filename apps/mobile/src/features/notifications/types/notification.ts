export type PushPlatform = "ios" | "android";

export interface RegisterPushToken {
  token: string;
  platform: PushPlatform;
  deviceId: string;
}

export interface DeactivatePushToken {
  token: string;
}

export interface MemoNotificationData {
  memoId: string;
  institutionId: string;
  url: string;
}
