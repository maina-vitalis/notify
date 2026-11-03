export interface UserProfileSettings {
  name: string;
  email: string;
  initials: string;
  role: string;
  department: string;
  staffId: string;
  status: "active" | "away" | "offline";
  avatarUrl?: string;
}

export interface WorkspaceSettings {
  id: string;
  name: string;
  campus: string;
  code: string;
  memberCount: number;
  role: string;
}

export interface DigitalSignatureInfo {
  isRegistered: boolean;
  certificateId: string;
  issuedDate: string;
  expiresDate: string;
  algorithm: string;
  status: "verified" | "expired" | "pending";
}

export interface NotificationSettings {
  pushDirectives: boolean;
  urgentMemos: boolean;
  emailDigest: boolean;
  signatureRequests: boolean;
  soundAndHaptics: boolean;
}

export interface SecuritySettings {
  biometricSigning: boolean;
  autoLockMinutes: number;
  requirePinForUrgent: boolean;
}

export interface StorageSettings {
  offlineMode: boolean;
  wifiOnlySync: boolean;
  cachedMemosCount: number;
  cacheSizeMb: string;
}

export interface AppSettingsState {
  profile: UserProfileSettings;
  workspace: WorkspaceSettings;
  signature: DigitalSignatureInfo;
  notifications: NotificationSettings;
  security: SecuritySettings;
  storage: StorageSettings;
}
