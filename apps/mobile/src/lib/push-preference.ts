import { Storage } from "./storage/storage";

const PUSH_ENABLED_KEY = "memo_push_enabled";

/** Whether this device should get memo pushes; on unless the user turned it off. */
export const isPushEnabledOnDevice = () =>
  Storage.getBoolean(PUSH_ENABLED_KEY) ?? true;

export const setPushEnabledOnDevice = (enabled: boolean) =>
  Storage.set(PUSH_ENABLED_KEY, enabled);

/** Back to the default, so the next person to sign in here starts with pushes on. */
export const resetPushPreference = () => Storage.remove(PUSH_ENABLED_KEY);
