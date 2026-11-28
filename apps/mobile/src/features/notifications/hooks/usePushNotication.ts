import * as Notifications from "expo-notifications";
import {
  AndroidImportance,
  AndroidNotificationPriority,
  AndroidNotificationVisibility,
} from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { getOrCreatePushDeviceId, registerToken } from "../api/notification.api";
import { MemoNotificationData } from "../types/notification";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";

// Must match the channelId the API sends with memo push messages
export const ANDROID_NOTIFICATION_CHANNEL_ID = "memos-default";

// How notifications are presented while the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
    priority: AndroidNotificationPriority.MAX,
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
      importance: AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#1a365d",
      enableVibrate: true,
      showBadge: true,
      lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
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
        deviceId: getOrCreatePushDeviceId(),
      });

      // remember it so sign-out can deactivate it
      useMobileAuthStore.getState().setPushToken(token);

      syncedTokenRef.current = token;
    }

    registerDeviceToken().catch((error) => {
      console.error("[Push] Failed to register push token:", error);
    });

    return () => {
      cancelled = true;
    };
  }, [hasHydrated, isAuthenticated, accessToken, institution, member]);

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
    if (data.institutionId === institution.id) {
      handledResponseIdRef.current = notificationId;
      queryClient.invalidateQueries({ queryKey: ["memos"] });

      // Prefer the API-provided deep link, fall back to the memo route
      const targetUrl =
        typeof data.url === "string" && data.url.startsWith("/")
          ? data.url
          : data.memoId
            ? `/memo/${data.memoId}`
            : null;

      if (targetUrl) {
        router.push(targetUrl as Parameters<typeof router.push>[0]);
      }
    }
  }, [
    lastResponse,
    hasHydrated,
    accessToken,
    institution,
    queryClient,
    router,
  ]);
}
