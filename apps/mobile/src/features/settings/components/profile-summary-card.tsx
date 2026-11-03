import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, User } from "@/components/icons";
import type { UserProfileSettings } from "../types";

interface ProfileSummaryCardProps {
  profile: UserProfileSettings;
  onEditProfile?: () => void;
  onViewIdCard?: () => void;
}

export function ProfileSummaryCard({
  profile,
  onEditProfile,
  onViewIdCard,
}: ProfileSummaryCardProps) {
  return (
    <View className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-sm shadow-black/5 gap-4">
      {/* Upper row: Avatar, Info, and Status Pill */}
      <View className="flex-row items-center gap-3.5">
        <View className="relative">
          <View className="h-16 w-16 rounded-2xl bg-foreground items-center justify-center shadow-md shadow-black/10">
            <Text className="text-background font-black text-xl tracking-wider">
              {profile.initials}
            </Text>
          </View>
          {/* Active indicator dot */}
          <View className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-emerald-500 border-2 border-card items-center justify-center">
            <View className="h-1.5 w-1.5 rounded-full bg-white" />
          </View>
        </View>

        <View className="flex-1 justify-center">
          <View className="flex-row items-center gap-1.5">
            <Text className="text-lg font-bold text-foreground tracking-tight">
              {profile.name}
            </Text>
            <ShieldCheck size={16} className="text-emerald-500" />
          </View>

          <Text className="text-xs text-muted-foreground mt-0.5" numberOfLines={1}>
            {profile.email}
          </Text>

          <View className="flex-row items-center gap-1.5 mt-1.5 flex-wrap">
            <Badge variant="secondary" className="px-2 py-0.5 rounded-md">
              <Text className="text-[10px] font-bold text-secondary-foreground">
                {profile.role}
              </Text>
            </Badge>

            <View className="h-1 w-1 rounded-full bg-muted-foreground/40" />

            <Text className="text-[11px] font-medium text-muted-foreground">
              {profile.staffId}
            </Text>
          </View>
        </View>
      </View>

      {/* Institutional Department Tag */}
      <View className="rounded-xl bg-secondary/50 border border-border/50 px-3.5 py-2.5 flex-row items-center justify-between">
        <View className="flex-1 mr-2">
          <Text className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
            Department
          </Text>
          <Text className="text-xs font-semibold text-foreground mt-0.5" numberOfLines={1}>
            {profile.department}
          </Text>
        </View>
        <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5">
          <Text className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
            Verified Staff
          </Text>
        </Badge>
      </View>

      {/* Profile Actions */}
      <View className="flex-row items-center gap-2 pt-0.5">
        <Pressable
          onPress={onEditProfile}
          className="flex-1 rounded-xl bg-secondary py-2.5 items-center justify-center active:bg-secondary/70 border border-border/60"
          role="button"
          accessibilityLabel="Edit profile details"
        >
          <Text className="text-xs font-bold text-foreground">
            Edit Profile
          </Text>
        </Pressable>

        <Pressable
          onPress={onViewIdCard}
          className="flex-1 rounded-xl bg-foreground py-2.5 items-center justify-center active:opacity-90 shadow-sm shadow-black/10"
          role="button"
          accessibilityLabel="View institutional ID badge"
        >
          <Text className="text-xs font-bold text-background">
            Digital ID Badge
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

