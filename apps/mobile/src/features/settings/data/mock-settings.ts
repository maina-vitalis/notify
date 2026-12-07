import type { AppSettingsState } from "../types/settings.types";

export const INITIAL_SETTINGS: AppSettingsState = {
  notifications: {
    pushNotifications: true,
    urgentMemosOnly: false,
  },
};
