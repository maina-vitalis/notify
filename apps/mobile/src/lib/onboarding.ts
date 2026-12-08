import { Storage } from "./storage/storage";

const ONBOARDING_SEEN_KEY = "onboarding_seen";

/** Whether this device has already been through the intro slides. */
export const hasSeenOnboarding = () =>
  Storage.getBoolean(ONBOARDING_SEEN_KEY) ?? false;

/** Remember the intro was finished or skipped, so it never shows again here. */
export const markOnboardingSeen = () => Storage.set(ONBOARDING_SEEN_KEY, true);
