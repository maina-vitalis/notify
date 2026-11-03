import type { AppSettingsState } from "../types";

export const INITIAL_SETTINGS: AppSettingsState = {
  profile: {
    name: "Alex Kiprono",
    email: "a.kiprono@tvet.ac.ke",
    initials: "AK",
    role: "Staff Member",
    status: "active",
  },
  notifications: {
    pushNotifications: true,
    urgentMemosOnly: false,
  },
};
