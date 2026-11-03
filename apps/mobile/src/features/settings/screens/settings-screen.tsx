import { useState } from "react";
import { Alert, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";
import {
  Bell,
  Check,
  ExternalLink,
  Info,
  KeyRound,
  Lock,
  LogOut,
  Moon,
  Radio,
  ShieldCheck,
  Smartphone,
} from "@/components/icons";
import { SettingsHeader } from "../components/settings-header";
import { ProfileSummaryCard } from "../components/profile-summary-card";
import { WorkspaceCard } from "../components/workspace-card";
import { DigitalSignatureCard } from "../components/digital-signature-card";
import { SettingsSection } from "../components/settings-section";
import { SettingsRow } from "../components/settings-row";
import { StorageSyncCard } from "../components/storage-sync-card";
import { INITIAL_SETTINGS } from "../data/mock-settings";
import type { AppSettingsState } from "../types";

interface SettingsScreenProps {
  onSignOut?: () => void;
  onEditProfile?: () => void;
  onViewIdCard?: () => void;
  onSwitchWorkspace?: () => void;
  onManageSignature?: () => void;
}

export function SettingsScreen({
  onSignOut,
  onEditProfile,
  onViewIdCard,
  onSwitchWorkspace,
  onManageSignature,
}: SettingsScreenProps) {
  const [settings, setSettings] = useState<AppSettingsState>(INITIAL_SETTINGS);
  const [darkMode, setDarkMode] = useState(false);

  // Notification toggle handlers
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

  // Security toggle handlers
  const handleToggleSecurity = (
    key: keyof AppSettingsState["security"],
    val: boolean,
  ) => {
    setSettings((prev) => ({
      ...prev,
      security: {
        ...prev.security,
        [key]: val,
      },
    }));
  };

  const handleClearCache = () => {
    Alert.alert(
      "Clear Local Cache",
      "This will remove cached memo attachments from this device. Memos will re-download when online.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => {
            setSettings((prev) => ({
              ...prev,
              storage: {
                ...prev.storage,
                cachedMemosCount: 0,
                cacheSizeMb: "0.0 MB",
              },
            }));
          },
        },
      ],
    );
  };

  const handleForceSync = () => {
    Alert.alert(
      "Sync Complete",
      "Local memo repository is fully synchronized with TVET MEMO Central server.",
    );
  };

  const handleSignOutPress = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out of this institutional device session?",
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
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
        className="px-5 pt-3"
        showsVerticalScrollIndicator={false}
      >
        <View className="max-w-md w-full mx-auto gap-5">
          {/* 1. Header */}
          <SettingsHeader
            title="Settings"
            badgeLabel="TVET-NBI-01"
            subText="Institutional profile, security & dispatch preferences"
          />

          {/* 2. User Profile Summary */}
          <ProfileSummaryCard
            profile={settings.profile}
            onEditProfile={onEditProfile}
            onViewIdCard={onViewIdCard}
          />

          {/* 3. Active Workspace Context */}
          <WorkspaceCard
            workspace={settings.workspace}
            onSwitchWorkspace={onSwitchWorkspace}
          />

          {/* 4. Official Digital Signature (Urgent/Official Directives) */}
          <DigitalSignatureCard
            signature={settings.signature}
            onManageSignature={onManageSignature}
          />

          {/* 5. Notification & Dispatch Preferences */}
          <SettingsSection title="Notification Directives">
            <SettingsRow
              icon={<Bell size={17} className="text-foreground" />}
              title="Push Directives"
              subtitle="Instant push alert on urgent memos & circulars"
              type="toggle"
              enabled={settings.notifications.pushDirectives}
              onToggle={(v) => handleToggleNotification("pushDirectives", v)}
            />

            <SettingsRow
              icon={<Radio size={17} className="text-foreground" />}
              title="Urgent Sound & Haptics"
              subtitle="Play distinctive high-priority alert tones"
              type="toggle"
              enabled={settings.notifications.urgentMemos}
              onToggle={(v) => handleToggleNotification("urgentMemos", v)}
            />

            <SettingsRow
              icon={<ShieldCheck size={17} className="text-foreground" />}
              title="Signature Requests"
              subtitle="Immediate notification when your signature is needed"
              type="toggle"
              enabled={settings.notifications.signatureRequests}
              onToggle={(v) => handleToggleNotification("signatureRequests", v)}
            />

            <SettingsRow
              icon={<Info size={17} className="text-foreground" />}
              title="Daily Executive Summary"
              subtitle="Consolidated digest dispatched at 7:30 AM"
              type="toggle"
              enabled={settings.notifications.emailDigest}
              onToggle={(v) => handleToggleNotification("emailDigest", v)}
              showDivider={false}
            />
          </SettingsSection>

          {/* 6. Security & Credentials */}
          <SettingsSection title="Security & Authentication">
            <SettingsRow
              icon={<Smartphone size={17} className="text-foreground" />}
              title="Biometric Memo Signing"
              subtitle="Require FaceID / Fingerprint to sign official memos"
              type="toggle"
              enabled={settings.security.biometricSigning}
              onToggle={(v) => handleToggleSecurity("biometricSigning", v)}
            />

            <SettingsRow
              icon={<Lock size={17} className="text-foreground" />}
              title="Change Account Password"
              subtitle="Last updated 42 days ago"
              type="link"
              onPress={() => {
                Alert.alert(
                  "Password Change",
                  "A secure password reset link will be sent to your institutional email.",
                );
              }}
            />

            <SettingsRow
              icon={<KeyRound size={17} className="text-foreground" />}
              title="Security PIN"
              subtitle="Configured for quick memo authentication"
              type="link"
              value="••••"
              onPress={() => {
                Alert.alert("Security PIN", "Manage your 4-digit signing PIN.");
              }}
            />

            <SettingsRow
              icon={<ShieldCheck size={17} className="text-foreground" />}
              title="Two-Factor (Email OTP)"
              subtitle="Mandatory for institutional staff"
              type="action"
              value="Enforced"
              showDivider={false}
            />
          </SettingsSection>

          {/* 7. Local Storage & Offline Mode */}
          <StorageSyncCard
            storage={settings.storage}
            onClearCache={handleClearCache}
            onForceSync={handleForceSync}
          />

          {/* 8. Application & Appearance */}
          <SettingsSection title="Application Preferences">
            <SettingsRow
              icon={<Moon size={17} className="text-foreground" />}
              title="Dark Mode"
              subtitle="Optimized for OLED displays"
              type="toggle"
              enabled={darkMode}
              onToggle={setDarkMode}
            />

            <SettingsRow
              icon={<Info size={17} className="text-foreground" />}
              title="Application Version"
              subtitle="Build 2026.11-RELEASE (Stable)"
              type="action"
              value="v1.0.4"
              showDivider={false}
            />
          </SettingsSection>

          {/* 9. Support & Legal */}
          <SettingsSection title="Institutional Support">
            <SettingsRow
              icon={<Info size={17} className="text-foreground" />}
              title="Registrar Help Desk"
              subtitle="Technical support & memo compliance"
              type="link"
              onPress={() => {
                Alert.alert(
                  "Help Desk",
                  "Contacting institutional ICT support.",
                );
              }}
            />

            <SettingsRow
              icon={<ExternalLink size={17} className="text-foreground" />}
              title="Institutional Privacy & Directives"
              subtitle="TVET Code of Governance & Document Standards"
              type="link"
              showDivider={false}
              onPress={() => {
                Alert.alert("Policy", "Opening TVET Document Standards.");
              }}
            />
          </SettingsSection>

          {/* 10. Danger Zone: Sign Out */}
          <View className="pt-1">
            <SettingsSection title="Session Management">
              <SettingsRow
                icon={<LogOut size={17} className="text-destructive" />}
                iconBgColor="bg-destructive/10 border-destructive/20"
                title="Sign Out of Session"
                subtitle="End current active session on this device"
                type="link"
                isDestructive
                showDivider={false}
                onPress={handleSignOutPress}
              />
            </SettingsSection>
          </View>

          {/* Institutional Footer note */}
          <View className="items-center py-2 gap-1">
            <Text className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
              TVET MEMO • Institutional Portal
            </Text>
            <Text className="text-[10px] text-muted-foreground/60 text-center">
              Secured with End-to-End Cryptographic Signatures
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
