import { SafeAreaView } from "react-native-safe-area-context";
import { useMemoStats } from "../hooks/use-memos";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import { Text } from "@/components/ui/text";
import { Check, Clock, RotateCwIcon } from "@/components/icons";
import { MemoAudienceMember } from "../types";
import { formatMemoDate, getInitials } from "../api/memos.api";

/** "deputy_principal" → "Deputy Principal" */
function formatRole(role: string) {
  return role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function MemberRow({
  member,
  detail,
}: {
  member: MemoAudienceMember;
  detail?: string;
}) {
  return (
    <View className="flex-row items-center gap-3 py-2.5">
      <View className="h-9 w-9 rounded-full bg-secondary border border-border/70 items-center justify-center">
        <Text className="text-xs font-bold text-foreground">
          {getInitials(member.name)}
        </Text>
      </View>
      <View className="flex-1">
        <Text
          numberOfLines={1}
          className="text-sm font-semibold text-foreground"
        >
          {member.name}
        </Text>
        <Text className="text-[11px] text-muted-foreground">
          {formatRole(member.role)}
        </Text>
      </View>
      {detail ? (
        <Text className="text-[11px] text-muted-foreground">{detail}</Text>
      ) : null}
    </View>
  );
}

export function MemoStatsScreen({ id }: { id: string }) {
  const {
    data: stats,
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
  } = useMemoStats(id);

  if (isPending) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="small" />
      </SafeAreaView>
    );
  }

  if (isError || !stats) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center p-6 gap-3">
        <Text className="text-sm font-semibold text-destructive text-center">
          {error instanceof Error ? error.message : "Statistics unavailable."}
        </Text>
        <Pressable
          onPress={() => refetch()}
          className="flex-row items-center gap-2 px-4 py-2 rounded-full bg-destructive/10 border border-destructive/25 active:opacity-80"
          role="button"
          accessibilityLabel="Retry loading statistics"
        >
          <RotateCwIcon size={14} className="text-destructive" />
          <Text className="text-xs font-bold text-destructive">Try Again</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const percent =
    stats.audienceCount > 0
      ? Math.min(100, Math.round((stats.readCount / stats.audienceCount) * 100))
      : 0;

  return (
    <SafeAreaView
      className="flex-1 bg-background"
      edges={["bottom", "left", "right"]}
    >
      <ScrollView
        className="px-5 pt-3"
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
            }}
          />
        }
      >
        <View className="max-w-md w-full mx-auto gap-4">
          {/* Summary */}
          <View className="rounded-3xl border border-border/80 bg-card p-5 gap-3">
            <Text className="text-3xl font-bold text-foreground">
              {stats.readCount}
              <Text className="text-base font-semibold text-muted-foreground">
                {` of ${stats.audienceCount} read`}
              </Text>
            </Text>
            <View className="h-2 rounded-full bg-secondary overflow-hidden">
              <View
                className="h-2 rounded-full bg-emerald-500"
                style={{ width: `${percent}%` }}
              />
            </View>
            <Text className="text-xs text-muted-foreground">
              {percent}% of the current audience. Pull down to refresh.
            </Text>
          </View>

          {/* Read by */}
          <View className="rounded-3xl border border-border/80 bg-card px-5 py-3">
            <View className="flex-row items-center gap-2 py-2">
              <Check
                size={14}
                className="text-emerald-600 dark:text-emerald-400"
              />
              <Text className="text-sm font-bold text-foreground">
                Read by ({stats.readers.length})
              </Text>
            </View>
            {stats.readers.length === 0 ? (
              <Text className="text-xs text-muted-foreground py-2">
                Nobody has opened this memo yet.
              </Text>
            ) : (
              stats.readers.map((reader) => (
                <MemberRow
                  key={reader.memberId}
                  member={reader}
                  detail={formatMemoDate(reader.readAt)}
                />
              ))
            )}
          </View>

          {/* Not read yet */}
          <View className="rounded-3xl border border-border/80 bg-card px-5 py-3">
            <View className="flex-row items-center gap-2 py-2">
              <Clock size={14} className="text-muted-foreground" />
              <Text className="text-sm font-bold text-foreground">
                Not read yet ({stats.notRead.length})
              </Text>
            </View>
            {stats.notRead.length === 0 ? (
              <Text className="text-xs text-muted-foreground py-2">
                Everyone in the audience has read it.
              </Text>
            ) : (
              stats.notRead.map((member) => (
                <MemberRow key={member.memberId} member={member} />
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
