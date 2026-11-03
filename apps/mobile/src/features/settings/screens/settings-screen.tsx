import { useState } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Bell,
  ChevronRight,
  Info,
  Lock,
  LogOut,
  ShieldCheck,
} from "@/components/icons";
import { Text } from "@/components/ui/text";
import { buttonVariants } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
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

  const handleConfirmSignOut = () => {
    onSignOut?.();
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
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Pressable
                  role="button"
                  accessibilityLabel="Sign Out"
                  className="rounded-3xl border border-destructive/25 bg-card p-4 shadow-sm shadow-black/5 active:bg-destructive/5 active:opacity-90 flex-row items-center justify-between"
                >
                  <View className="flex-row items-center gap-3.5 flex-1 mr-2">
                    <View className="h-10 w-10 rounded-2xl bg-destructive/10 border border-destructive/20 items-center justify-center">
                      <LogOut size={18} className="text-destructive" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-bold tracking-tight text-destructive">
                        Sign Out
                      </Text>
                      <Text className="text-xs text-muted-foreground mt-0.5 leading-snug">
                        Sign out from this device
                      </Text>
                    </View>
                  </View>
                  <ChevronRight size={18} className="text-destructive/50" />
                </Pressable>
              </AlertDialogTrigger>

              <AlertDialogContent className="max-w-[340px] sm:max-w-[380px] rounded-3xl p-6">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-xl font-bold text-foreground">
                    Sign Out
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-sm text-muted-foreground leading-relaxed mt-1">
                    Are you sure you want to sign out? You will need to sign
                    back in with your credentials to access your institutional
                    memos.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex-row items-center gap-2.5 mt-2">
                  <AlertDialogCancel className="flex-1 rounded-xl border-border/80 text-center">
                    <Text>Cancel</Text>
                  </AlertDialogCancel>
                  <AlertDialogAction
                    className={cn(
                      "flex-1 rounded-xl shadow-none text-center bg-red-500 text-white",
                    )}
                    onPress={handleConfirmSignOut}
                  >
                    <Text>Sign Out</Text>
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
