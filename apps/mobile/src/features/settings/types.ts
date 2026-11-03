export interface UserProfileSettings {
  name: string;
  email: string;
  initials: string;
  role: string;
  status: "active" | "away" | "offline";
  avatarUrl?: string;
}

export interface NotificationSettings {
  pushNotifications: boolean;
  urgentMemosOnly: boolean;
}

export interface AppSettingsState {
  profile: UserProfileSettings;
  notifications: NotificationSettings;
}
