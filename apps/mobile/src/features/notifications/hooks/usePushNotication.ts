import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import * as Crypto from "expo-crypto";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { Storage } from "@/lib/storage/storage";
import { useMobileAuthStore } from "@/lib/stores/auth-store";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { registerToken } from "../api/notification.api";
import { MemoNotificationData } from "../types/notification";

export const ANDROID_NOTIFICATION_CHANNEL_ID = "default";

// How notifications are presented while the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
    priority: Notifications.AndroidNotificationPriority.MAX,
  }),
});

// Android only: create the notification channel
async function ensureAndroid() {
  if (Platform.OS !== "android") {
    return;
  }

  await Notifications.setNotificationChannelAsync(
    ANDROID_NOTIFICATION_CHANNEL_ID,
    {
      name: "Memo notifications",
      description: "Official memos, alerts, and institutional updates",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#1a365d",
      sound: "default",
      enableVibrate: true,
      showBadge: true,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    },
  );
}

async function resolveExpoPushToken(): Promise<string | null> {
  if (!Device.isDevice) {
    return null;
  }

  // Android 13+: channel must exist before requesting permission/token
  await ensureAndroid();

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    return null;
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  if (!projectId) {
    console.warn("[Push] Missing EAS projectId — cannot register push token.");
    return null;
  }

  const tokenResponse = await Notifications.getExpoPushTokenAsync({
    projectId,
  });

  return tokenResponse.data;
}

const PUSH_DEVICE_ID_KEY = "memo_push_device_id";

// Stable per-install ID, generated once and persisted
function resolveDeviceId(): string {
  const storedDeviceId = Storage.getString(PUSH_DEVICE_ID_KEY);
  if (storedDeviceId) {
    return storedDeviceId;
  }

  const deviceId = Crypto.randomUUID();
  Storage.set(PUSH_DEVICE_ID_KEY, deviceId);
  return deviceId;
}

export function usePushNotification() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const syncedTokenRef = useRef<string | null>(null);
  const handledResponseIdRef = useRef<string | null>(null);
  const lastResponse = Notifications.useLastNotificationResponse();

  const { hasHydrated, isAuthenticated, institution, member, accessToken } =
    useMobileAuthStore();

  // Register the push token once per login/token
  useEffect(() => {
    if (!hasHydrated || !institution || !member || !isAuthenticated) {
      return;
    }
    let cancelled = false;

    async function registerDeviceToken() {
      const token = await resolveExpoPushToken();
      if (cancelled || !token) return;

      if (syncedTokenRef.current === token) return;

      await registerToken({
        token,
        platform: Platform.OS === "ios" ? "ios" : "android",
        // deviceId: resolveDeviceId(),
      });

      syncedTokenRef.current = token;
    }

    registerDeviceToken().catch((error) => {
      console.error("[Push] Failed to register push token:", error);
    });

    return () => {
      cancelled = true;
    };
  }, [hasHydrated, isAuthenticated, accessToken, institution?.id, member?.id]);

  // Foreground notifications: refresh the memo list
  useEffect(() => {
    if (!accessToken) {
      return;
    }

    const receivedSub = Notifications.addNotificationReceivedListener(() => {
      queryClient.invalidateQueries({ queryKey: ["memos"] });
    });

    return () => receivedSub.remove();
  }, [accessToken, queryClient]);

  // Notification taps (cold start, background, and live) via the hook
  useEffect(() => {
    if (!lastResponse || !hasHydrated || !institution || !accessToken) {
      return;
    }

    const notificationId = lastResponse.notification.request.identifier;
    if (handledResponseIdRef.current === notificationId) return;

    const data = lastResponse.notification.request.content
      .data as Partial<MemoNotificationData>;

    // Only act on memos belonging to the current institution
    if (data.memoId && data.institutionId === institution.id) {
      handledResponseIdRef.current = notificationId;
      queryClient.invalidateQueries({ queryKey: ["memos"] });
      // router.push(`/memo/${data.memoId}`); // enable once the memo route exists
    }
  }, [
    lastResponse,
    hasHydrated,
    accessToken,
    institution?.id,
    queryClient,
    router,
  ]);
}
