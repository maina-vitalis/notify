import { useMemo } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";
import { MemoCard } from "@/features/memos/components/memo-card";
import type { Memo } from "@/features/memos/types";
import { router } from "expo-router";
import { Bookmark, RotateCw } from "@/components/icons";
import { useSavedMemos } from "@/features/memos/hooks/use-memos";

interface BookmarkGroup {
  label: string;
  memos: Memo[];
}

function groupMemosByDate(memos: Memo[]): BookmarkGroup[] {
  const groups = new Map<string, Memo[]>();

  for (const memo of memos) {
    const date = memo.savedAt ? new Date(memo.savedAt) : null;
    const validDate = date && !Number.isNaN(date.getTime()) ? date : null;

    let label: string;
    if (!validDate) {
      label = "Earlier";
    } else {
      const now = new Date();
      const startOfDay = (d: Date) =>
        new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const diffInDays = Math.round(
        (startOfDay(now) - startOfDay(validDate)) / (24 * 60 * 60 * 1000),
      );

      if (diffInDays === 0) {
        label = "Today";
      } else if (diffInDays === 1) {
        label = "Yesterday";
      } else if (validDate.getFullYear() === now.getFullYear()) {
        label = validDate.toLocaleDateString([], {
          weekday: "short",
          month: "short",
          day: "numeric",
        });
      } else {
        label = validDate.toLocaleDateString([], {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      }
    }

    const bucket = groups.get(label);
    if (bucket) {
      bucket.push(memo);
    } else {
      groups.set(label, [memo]);
    }
  }

  return Array.from(groups.entries()).map(([label, grouped]) => ({
    label,
    memos: grouped,
  }));
}

export default function SavedTab() {
  const {
    data: memos = [],
    isPending,
    isError,
    error,
    refetch,
  } = useSavedMemos();

  const groups = useMemo(() => groupMemosByDate(memos), [memos]);

  const openMemo = (memo: Memo) => {
    router.push(`/memo/${memo.id}`);
  };

  return (
    <SafeAreaView className="bg-background flex-1" edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        className="px-5 pt-3"
        showsVerticalScrollIndicator={false}
      >
        <View className="max-w-md w-full mx-auto gap-4">
          {/* Header */}
          <View className="gap-1 pt-1">
            <Text className="text-2xl font-bold tracking-tight text-foreground">
              Saved Memos
            </Text>
            <Text className="text-sm text-muted-foreground">
              Memos you bookmarked, most recently saved first.
            </Text>
          </View>

          {isPending ? (
            <View className="rounded-3xl border border-border/70 bg-card p-8 items-center justify-center gap-3">
              <ActivityIndicator size="small" />
              <Text className="text-sm text-muted-foreground">
                Loading saved memos...
              </Text>
            </View>
          ) : isError ? (
            <View className="rounded-3xl border border-destructive/25 bg-destructive/5 p-6 items-center justify-center gap-3">
              <Text className="text-sm font-semibold text-destructive text-center">
                {error instanceof Error
                  ? error.message
                  : "Failed to load saved memos."}
              </Text>
              <Pressable
                onPress={() => refetch()}
                className="flex-row items-center gap-2 px-4 py-2 rounded-full bg-destructive/10 border border-destructive/25 active:opacity-80"
                role="button"
                accessibilityLabel="Retry loading saved memos"
              >
                <RotateCw size={14} className="text-destructive" />
                <Text className="text-xs font-bold text-destructive">
                  Try Again
                </Text>
              </Pressable>
            </View>
          ) : memos.length === 0 ? (
            <View className="rounded-3xl border border-dashed border-border p-8 items-center justify-center gap-2">
              <View className="h-11 w-11 rounded-full bg-secondary items-center justify-center">
                <Bookmark size={20} className="text-muted-foreground" />
              </View>
              <Text className="text-sm font-semibold text-foreground">
                No saved memos yet
              </Text>
              <Text className="text-xs text-muted-foreground text-center">
                Tap the bookmark on any memo to keep it here for quick access.
              </Text>
            </View>
          ) : (
            groups.map((group) => (
              <View key={group.label} className="gap-3">
                <View className="flex-row items-center gap-2.5 pt-1">
                  <Text className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {group.label}
                  </Text>
                  <View className="h-px flex-1 bg-border/60" />
                  <Text className="text-[10px] font-semibold text-muted-foreground">
                    {group.memos.length}
                  </Text>
                </View>
                <View className="gap-3">
                  {group.memos.map((memo) => (
                    <MemoCard key={memo.id} memo={memo} onPress={openMemo} />
                  ))}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
