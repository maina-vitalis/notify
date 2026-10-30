import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { Folder, PenLine } from "@/components/icons";
import type { WorkspaceStats } from "../types";

interface StatCardsProps {
  stats: WorkspaceStats;
  selectedFilter?: string;
  onFilterChange?: (filter: "all" | "unread" | "needSign") => void;
}

export function StatCards({
  stats,
  selectedFilter = "all",
  onFilterChange,
}: StatCardsProps) {
  return (
    <View className="flex-row items-stretch gap-2.5 sm:gap-3">
      {/* 1. Unread Memos Card */}
      <Pressable
        onPress={() => onFilterChange?.("unread")}
        className="flex-1 rounded-2xl border border-border/80 bg-card p-3 sm:p-3.5 shadow-sm shadow-black/5 justify-between min-h-[96px] active:opacity-90"
        role="button"
        accessibilityLabel={`Unread memos: ${stats.unreadCount} new`}
      >
        <View className="flex-row items-center justify-between">
          <Text className="text-xs font-semibold text-muted-foreground">
            Unread
          </Text>
          <View className="h-2 w-2 rounded-full bg-red-500" />
        </View>

        <View className="flex-row items-baseline mt-2">
          <Text className="text-2xl font-black tracking-tight text-foreground">
            {stats.unreadCount}
          </Text>
          <Text className="text-xs font-medium text-muted-foreground ml-1">
            new
          </Text>
        </View>
      </Pressable>

      {/* 2. Need Sign (Urgent Dark Card) */}
      <Pressable
        onPress={() => onFilterChange?.("needSign")}
        className="flex-1 rounded-2xl bg-foreground p-3 sm:p-3.5 shadow-md shadow-black/15 justify-between min-h-[96px] active:opacity-90"
        role="button"
        accessibilityLabel={`Need sign memos: ${stats.needSignCount} urgent`}
      >
        <View className="flex-row items-center justify-between">
          <Text className="text-xs font-semibold text-background/90">
            Need Sign
          </Text>
          <View className="h-6 w-6 rounded-full bg-emerald-500/20 items-center justify-center">
            <PenLine size={13} className="text-emerald-400" />
          </View>
        </View>

        <View className="flex-row items-center justify-between mt-2">
          <Text className="text-2xl font-black tracking-tight text-background">
            {stats.needSignCount}
          </Text>
          <View className="px-1.5 py-0.5 rounded-full bg-destructive">
            <Text className="text-[9px] font-black uppercase tracking-wider text-white">
              URGENT
            </Text>
          </View>
        </View>
      </Pressable>

      {/* 3. All Memos Card */}
      <Pressable
        onPress={() => onFilterChange?.("all")}
        className="flex-1 rounded-2xl border border-border/80 bg-card p-3 sm:p-3.5 shadow-sm shadow-black/5 justify-between min-h-[96px] active:opacity-90"
        role="button"
        accessibilityLabel={`All memos: ${stats.totalCount} total`}
      >
        <View className="flex-row items-center justify-between">
          <Text className="text-xs font-semibold text-muted-foreground">
            All Memos
          </Text>
          <Folder size={15} className="text-muted-foreground" />
        </View>

        <View className="flex-row items-baseline mt-2">
          <Text className="text-2xl font-black tracking-tight text-foreground">
            {stats.totalCount}
          </Text>
          <Text className="text-xs font-medium text-muted-foreground ml-1">
            total
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

