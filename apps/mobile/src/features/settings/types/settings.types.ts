export interface NotificationSettings {
  pushNotifications: boolean;
  urgentMemosOnly: boolean;
}

export interface AppSettingsState {
  notifications: NotificationSettings;
}

/** GET /auth/me */
export interface Profile {
  user: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    platformRole: "user" | "super_admin";
  };
  institution: { id: string; name: string; code: string } | null;
  member: {
    id: string;
    role: string;
    departments: { id: string; name: string; code: string }[];
    notifyUrgentOnly: boolean;
  } | null;
}

/** PATCH /users/me: send only what changed. */
export interface UpdateProfileInput {
  name?: string;
  notifyUrgentOnly?: boolean;
}
