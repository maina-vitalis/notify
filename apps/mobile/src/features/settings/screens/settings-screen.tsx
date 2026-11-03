import { useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Bell,
  Info,
  Lock,
  LogOut,
  Moon,
  ShieldCheck,
} from "@/components/icons";
import { SettingsHeader } from "../components/settings-header";
import { ProfileSummaryCard } from "../components/profile-summary-card";
import { SettingsSection } from "../components/settings-section";
import { SettingsRow } from "../components/settings-row";
import { INITIAL_SETTINGS } from "../data/mock-settings";
import type { AppSettingsState } from "../types";

interface SettingsScreenProps {
  onSignOut?: () => void;
  onChangePassword?: () => void;
}

export function SettingsScreen({
  onSignOut,
  onChangePassword,
}: SettingsScreenProps) {
  const [settings, setSettings] = useState<AppSettingsState>(INITIAL_SETTINGS);

  const handleToggleNotification = (
    key: keyof AppSettingsState["notifications"],
    val: boolean,
  ) => {
    setSettings((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: val,
      },
    }));
  };

  const handleSignOutPress = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out of this account?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: () => onSignOut?.(),
        },
      ],
    );
  };

  return (
    <SafeAreaView className="bg-background flex-1" edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}
        className="px-5 pt-3"
        showsVerticalScrollIndicator={false}
      >
        <View className="max-w-md w-full mx-auto gap-5">
          {/* 1. Header */}
          <SettingsHeader
            title="Settings"
            badgeLabel="ACCOUNT"
            subText="Manage your account and preferences"
          />

          {/* 2. User Profile Summary */}
          <ProfileSummaryCard profile={settings.profile} />

          {/* 3. Notifications */}
          <SettingsSection title="Notifications">
            <SettingsRow
              icon={<Bell size={17} className="text-foreground" />}
              title="Push Notifications"
              subtitle="Alerts for new institutional memos"
              type="toggle"
              enabled={settings.notifications.pushNotifications}
              onToggle={(v) => handleToggleNotification("pushNotifications", v)}
            />

            <SettingsRow
              icon={<Bell size={17} className="text-foreground" />}
              title="Urgent Memos Only"
              subtitle="Only notify for high-priority directives"
              type="toggle"
              enabled={settings.notifications.urgentMemosOnly}
              onToggle={(v) => handleToggleNotification("urgentMemosOnly", v)}
              showDivider={false}
            />
          </SettingsSection>

          {/* 4. Account & Security */}
          <SettingsSection title="Account & Security">
            <SettingsRow
              icon={<Lock size={17} className="text-foreground" />}
              title="Change Password"
              subtitle="Update your sign-in password"
              type="link"
              onPress={
                onChangePassword ||
                (() => {
                  Alert.alert(
                    "Change Password",
                    "A password reset link will be sent to your email address.",
                  );
                })
              }
            />

            <SettingsRow
              icon={<ShieldCheck size={17} className="text-foreground" />}
              title="Email Verification"
              subtitle="Verified account email"
              type="action"
              value="Verified"
              showDivider={false}
            />
          </SettingsSection>

          {/* 5. Preferences */}
          <SettingsSection title="Preferences">
            <SettingsRow
              icon={<Info size={17} className="text-foreground" />}
              title="App Version"
              subtitle="Build 2026.11"
              type="action"
              value="v1.0.0"
              showDivider={false}
            />
          </SettingsSection>

          {/* 6. Sign Out */}
          <View className="pt-1">
            <SettingsSection title="Session">
              <SettingsRow
                icon={<LogOut size={17} className="text-destructive" />}
                iconBgColor="bg-destructive/10 border-destructive/20"
                title="Sign Out"
                subtitle="Sign out from this device"
                type="link"
                isDestructive
                showDivider={false}
                onPress={handleSignOutPress}
              />
            </SettingsSection>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
