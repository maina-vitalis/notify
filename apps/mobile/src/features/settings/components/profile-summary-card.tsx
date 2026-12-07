import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { Badge } from "@/components/ui/badge";
import { ChevronRight } from "@/components/icons";
import type { Profile } from "../types/settings.types";

/** "Jane Wanjiru Doe" → "JD". */
function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

/** "deputy_principal" → "Deputy Principal". */
function formatRole(role: string) {
  return role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

interface ProfileSummaryCardProps {
  profile?: Profile;
  isLoading: boolean;
  onPress?: () => void;
}

/** Who's signed in: name, email, role, department and institution. Tap to edit the name. */
export function ProfileSummaryCard({
  profile,
  isLoading,
  onPress,
}: ProfileSummaryCardProps) {
  if (isLoading || !profile) {
    return (
      <View className="rounded-3xl border border-border/80 bg-card p-4 flex-row items-center gap-3.5">
        <View className="h-14 w-14 rounded-2xl bg-muted" />
        <View className="flex-1 gap-2">
          <View className="h-4 w-32 rounded bg-muted" />
          <View className="h-3 w-44 rounded bg-muted" />
        </View>
      </View>
    );
  }

  const { user, member, institution } = profile;
  const department = member?.departments[0]?.name;

  return (
    <Pressable
      onPress={onPress}
      role="button"
      accessibilityLabel="Edit your name"
      className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-sm shadow-black/5 flex-row items-center gap-3.5 active:opacity-90"
    >
      <View className="h-14 w-14 rounded-2xl bg-foreground items-center justify-center">
        <Text className="text-background font-black text-lg tracking-wider">
          {initialsOf(user.name)}
        </Text>
      </View>

      <View className="flex-1">
        <Text
          className="text-base font-bold text-foreground tracking-tight"
          numberOfLines={1}
        >
          {user.name}
        </Text>
        <Text
          className="text-xs text-muted-foreground mt-0.5"
          numberOfLines={1}
        >
          {user.email}
        </Text>

        <View className="flex-row flex-wrap items-center gap-1.5 mt-1.5">
          {member ? (
            <Badge variant="secondary" className="px-2 py-0.5 rounded-md">
              <Text className="text-[10px] font-bold text-secondary-foreground">
                {formatRole(member.role)}
              </Text>
            </Badge>
          ) : null}
          <Text className="text-[11px] text-muted-foreground" numberOfLines={1}>
            {[department, institution?.name].filter(Boolean).join(" · ")}
          </Text>
        </View>
      </View>

      <ChevronRight size={18} className="text-muted-foreground/60" />
    </Pressable>
  );
}
