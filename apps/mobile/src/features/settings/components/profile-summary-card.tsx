import { View } from "react-native";
import { Text } from "@/components/ui/text";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck } from "@/components/icons";
import type { UserProfileSettings } from "../types";

interface ProfileSummaryCardProps {
  profile: UserProfileSettings;
}

export function ProfileSummaryCard({ profile }: ProfileSummaryCardProps) {
  return (
    <View className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-sm shadow-black/5 flex-row items-center gap-3.5">
      <View className="relative">
        <View className="h-14 w-14 rounded-2xl bg-foreground items-center justify-center shadow-sm shadow-black/10">
          <Text className="text-background font-black text-lg tracking-wider">
            {profile.initials}
          </Text>
        </View>
        {/* Active indicator dot */}
        <View className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-card items-center justify-center">
          <View className="h-1 w-1 rounded-full bg-white" />
        </View>
      </View>

      <View className="flex-1 justify-center">
        <View className="flex-row items-center gap-1.5">
          <Text className="text-base font-bold text-foreground tracking-tight">
            {profile.name}
          </Text>
          <ShieldCheck size={15} className="text-emerald-500" />
        </View>

        <Text className="text-xs text-muted-foreground mt-0.5" numberOfLines={1}>
          {profile.email}
        </Text>

        <View className="flex-row items-center gap-1.5 mt-1.5">
          <Badge variant="secondary" className="px-2 py-0.5 rounded-md">
            <Text className="text-[10px] font-bold text-secondary-foreground">
              {profile.role}
            </Text>
          </Badge>
          <Text className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            • Active Session
          </Text>
        </View>
      </View>
    </View>
  );
}
