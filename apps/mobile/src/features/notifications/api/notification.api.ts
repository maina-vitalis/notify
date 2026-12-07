import * as Crypto from "expo-crypto";
import { mobileApiClient } from "@/lib/api-client";
import { DeactivatePushToken, RegisterPushToken } from "../types/notification";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";
import { Storage } from "@/lib/storage/storage";

export const PUSH_DEVICE_ID_KEY = "memo_push_device_id";

function toMessage(error: unknown, fallback: string) {
  const err = error as {
    response?: { data?: { message?: string } };
    message?: string;
  };

  return err?.response?.data?.message || err?.message || fallback;
}

export async function registerToken(payload: RegisterPushToken) {
  try {
    const res = await mobileApiClient.post("/notification/token", payload);
    return res.data;
  } catch (error) {
    throw new Error(
      toMessage(error, "Failed to register this device for notifications."),
    );
  }
}

export async function deactivatePushToken(payload: DeactivatePushToken) {
  try {
    const res = await mobileApiClient.delete("/notification/token", {
      data: payload,
    });
    return res.data;
  } catch (error) {
    throw new Error(
      toMessage(error, "Failed to deactivate notifications on this device."),
    );
  }
}

/** Stable per-install ID, generated once and persisted. */
export function getOrCreatePushDeviceId(): string {
  const storedDeviceId = Storage.getString(PUSH_DEVICE_ID_KEY);
  if (storedDeviceId) {
    return storedDeviceId;
  }

  // expo-crypto.randomUUID keeps the dependency list lean vs expo-random
  const deviceId = Crypto.randomUUID();
  Storage.set(PUSH_DEVICE_ID_KEY, deviceId);
  return deviceId;
}

/**
 * Deactivate this device's push token on the server.
 * Call BEFORE clearing the auth store on sign-out; best effort.
 */
export async function deactivateCurrentDevicePushToken(): Promise<void> {
  const { pushToken } = useMobileAuthStore.getState();
  if (!pushToken) return;

  try {
    await deactivatePushToken({
      token: pushToken,
      deviceId: getOrCreatePushDeviceId(),
    });
  } catch {
    // best effort: the session dies with sign-out anyway
  }
}

/** Turns pushes off for this device on the server; throws so the switch can roll back. */
export async function deactivateThisDevice(): Promise<void> {
  const { pushToken, setPushToken } = useMobileAuthStore.getState();
  if (!pushToken) return; // never registered, nothing to turn off
  await deactivatePushToken({
    token: pushToken,
    deviceId: getOrCreatePushDeviceId(),
  });
  setPushToken(null);
}
