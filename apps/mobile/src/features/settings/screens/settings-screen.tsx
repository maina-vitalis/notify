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
import { SettingsHeader } from "../components/settings-header";
import { ProfileSummaryCard } from "../components/profile-summary-card";
import { SettingsSection } from "../components/settings-section";
import { SettingsRow } from "../components/settings-row";
import { useProfile, useUpdateProfile } from "../hooks/use-settings";
import { usePushPreference } from "@/features/notifications/hooks/usePushNotication";
import Constants from "expo-constants";

interface SettingsScreenProps {
  onSignOut?: () => void;
  onChangePassword?: () => void;
  onEditProfile?: () => void;
  onSignOutEverywhere?: () => void;
  isSigningOutEverywhere?: boolean;
}

export function SettingsScreen({
  onSignOut,
  onChangePassword,
  onEditProfile,
  isSigningOutEverywhere,
  onSignOutEverywhere,
}: SettingsScreenProps) {
  const { data: profile, isLoading } = useProfile();
  const push = usePushPreference();
  const {
    mutate: updateProfile,
    isPending: savingPref,
    variables,
  } = useUpdateProfile();

  const handleConfirmSignOut = () => {
    onSignOut?.();
  };

  const urgentOnly =
    savingPref && variables?.notifyUrgentOnly !== undefined
      ? variables.notifyUrgentOnly
      : (profile?.member?.notifyUrgentOnly ?? false);

  const showError = (error: Error) =>
    Alert.alert("Couldn't save that setting", error.message);

  const APP_VERSION = Constants.expoConfig?.version ?? "dev";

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
          <ProfileSummaryCard
            profile={profile}
            isLoading={isLoading}
            onPress={onEditProfile}
          />

          {/* 3. Notifications */}
          <SettingsSection title="Notifications">
            <SettingsRow
              icon={<Bell size={17} className="text-foreground" />}
              title="Push Notifications"
              subtitle="Alerts for new institutional memos"
              type="toggle"
              enabled={push.enabled}
              onToggle={(v) => push.setPushEnabled(v, { onError: showError })}
            />

            {profile?.member ? (
              <SettingsRow
                icon={<Bell size={17} className="text-foreground" />}
                title="Urgent Memos Only"
                subtitle="Still delivered to your inbox, just without the alert"
                type="toggle"
                enabled={urgentOnly}
                onToggle={(v) =>
                  updateProfile({ notifyUrgentOnly: v }, { onError: showError })
                }
                showDivider={false}
              />
            ) : null}
          </SettingsSection>

          {/* 4. Account & Security */}
          <SettingsSection title="Account & Security">
            <SettingsRow
              icon={<Lock size={17} className="text-foreground" />}
              title="Change Password"
              subtitle="Update your sign-in password"
              type="link"
              onPress={onChangePassword}
            />

            <SettingsRow
              icon={<ShieldCheck size={17} className="text-foreground" />}
              title="Email Verification"
              subtitle="Verified account email"
              type="action"
              value="Verified"
              showDivider={false}
            />

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <SettingsRow
                  icon={<LogOut size={17} className="text-destructive" />}
                  title="Sign out everywhere"
                  subtitle="Every phone and browser, this one included"
                  type="link"
                  isDestructive
                  showDivider={false}
                />
              </AlertDialogTrigger>
              <AlertDialogContent className="max-w-[340px] rounded-3xl p-6">
                <AlertDialogHeader>
                  <AlertDialogTitle>Sign out everywhere?</AlertDialogTitle>
                  <AlertDialogDescription>
                    You&apos;ll be signed out on every device, including this
                    one. Use this if you lost a phone or think someone else
                    knows your password.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex-row gap-2.5 mt-2">
                  <AlertDialogCancel className="flex-1 rounded-xl">
                    <Text>Cancel</Text>
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onPress={onSignOutEverywhere}
                    className="flex-1 rounded-xl bg-destructive"
                  >
                    <Text className="text-white">
                      {isSigningOutEverywhere
                        ? "Signing out..."
                        : "Sign out everywhere"}
                    </Text>
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </SettingsSection>

          {/* 5. Preferences */}
          <SettingsSection title="Preferences">
            <SettingsRow
              icon={<Info size={17} className="text-foreground" />}
              title="App version"
              type="action"
              value={`v${APP_VERSION}`}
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
                  <AlertDialogAction onPress={handleConfirmSignOut} asChild>
                    <Pressable className="flex-1 rounded-xl shadow-none text-center bg-red-500 text-white">
                      <Text>Sign Out</Text>
                    </Pressable>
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
