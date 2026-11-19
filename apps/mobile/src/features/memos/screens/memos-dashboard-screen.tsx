import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";
import {
  ListFilter,
  PenLine,
  Search,
  SlidersHorizontal,
} from "@/components/icons";
import { MemosHeader } from "../components/memos-header";
import { OfflineBanner } from "../components/offline-banner";
import { StatCards } from "../components/stat-cards";
import { MemoCard } from "../components/memo-card";
import { INITIAL_MEMOS, INITIAL_WORKSPACE_STATS } from "../data/mock-memos";
import type { Memo } from "../types";
import { router } from "expo-router";
import { useMemoPermissions } from "../hooks/use-memo-permissions";

interface MemosDashboardScreenProps {
  onMemoPress?: (memo: Memo) => void;
  onSignMemo?: (memo: Memo) => void;
  onProfilePress?: () => void;
}

export function MemosDashboardScreen({
  onMemoPress,
  onSignMemo,
  onProfilePress,
}: MemosDashboardScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "unread" | "needSign">(
    "all",
  );
  const { canCreateMemo } = useMemoPermissions();
  const [memos, setMemos] = useState<Memo[]>(INITIAL_MEMOS);
  const [stats, setStats] = useState(INITIAL_WORKSPACE_STATS);

  // Filtered memos according to search and selected stat card
  const filteredMemos = useMemo(() => {
    return memos.filter((item) => {
      // Stat filter
      if (filterMode === "unread" && !item.isUnread) return false;
      if (
        filterMode === "needSign" &&
        (!item.requiresSignature || item.isSigned)
      ) {
        return false;
      }

      // Search query filter
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q) ||
        item.author.name.toLowerCase().includes(q) ||
        (item.category && item.category.toLowerCase().includes(q))
      );
    });
  }, [memos, filterMode, searchQuery]);

  const handleSign = (targetMemo: Memo) => {
    setMemos((prev) =>
      prev.map((m) =>
        m.id === targetMemo.id ? { ...m, isSigned: true, isUnread: false } : m,
      ),
    );
    setStats((prev) => ({
      ...prev,
      needSignCount: Math.max(0, prev.needSignCount - 1),
    }));
    onSignMemo?.(targetMemo);
  };

  return (
    <SafeAreaView className="bg-background flex-1" edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
          className="px-5 pt-3"
          showsVerticalScrollIndicator={false}
        >
          <View className="max-w-md w-full mx-auto gap-4">
            {/* 1. Header (Avatar AK, Workspace Name, Search Action) */}
            <MemosHeader
              initials="AK"
              workspaceName="Notify"
              onProfilePress={onProfilePress}
              onSearchPress={() => {}}
            />

            {/* 2. Offline Mode Banner */}
            <OfflineBanner
              modeText="Offline Mode"
              subText="Serving synchronized local cache"
              badgeLabel="Cached Data"
            />

            {/* 3. Search Bar with Controls */}
            <View className="flex-row items-center rounded-2xl border border-border/80 bg-card px-4 h-12 shadow-sm shadow-black/5 gap-3">
              <Search size={18} className="text-muted-foreground" />
              <TextInput
                placeholder="Search memos, authors, or topics..."
                placeholderTextColor="hsl(252 2% 47%)"
                value={searchQuery}
                onChangeText={setSearchQuery}
                className="flex-1 text-sm text-foreground py-0"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Pressable
                hitSlop={8}
                className="p-1"
                role="button"
                accessibilityLabel="Search filters"
              >
                <SlidersHorizontal
                  size={16}
                  className="text-muted-foreground"
                />
              </Pressable>
            </View>

            {/* 4. Metric Cards (Unread, Need Sign, All Memos) */}
            <StatCards
              stats={stats}
              selectedFilter={filterMode}
              onFilterChange={(filter) => {
                setFilterMode((prev) => (prev === filter ? "all" : filter));
              }}
            />

            {/* 5. Recent Memos Section Header */}
            <View className="flex-row items-center justify-between pt-3 pb-1">
              <View className="flex-row items-center gap-2.5">
                <Text className="text-xl font-bold tracking-tight text-foreground">
                  Recent Memos
                </Text>
                <View className="px-2.5 py-0.5 rounded-full bg-secondary border border-border/40">
                  <Text className="text-xs font-semibold text-secondary-foreground">
                    {filteredMemos.length} latest
                  </Text>
                </View>
              </View>

              {/* Filter Button */}
              <Pressable
                onPress={() => {
                  setFilterMode((prev) =>
                    prev === "all" ? "needSign" : "all",
                  );
                }}
                className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border border-border/80 bg-card shadow-sm shadow-black/5 active:bg-secondary"
                role="button"
                accessibilityLabel="Filter memos"
              >
                <ListFilter size={13} className="text-foreground" />
                <Text className="text-xs font-semibold text-foreground">
                  Filter
                </Text>
              </Pressable>
            </View>

            {/* 6. Memos List */}
            <View className="gap-3.5">
              {filteredMemos.map((memo) => (
                <MemoCard
                  key={memo.id}
                  memo={memo}
                  onPress={onMemoPress}
                  onSign={handleSign}
                />
              ))}

              {filteredMemos.length === 0 ? (
                <View className="rounded-3xl border border-dashed border-border p-8 items-center justify-center my-4">
                  <Text className="text-sm font-semibold text-foreground">
                    No memos match your filter
                  </Text>
                  <Text className="text-xs text-muted-foreground mt-1 text-center">
                    Try adjusting your search query or reset the filter.
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </ScrollView>

        {/* Floating Action Button (FAB) */}
        {canCreateMemo && (
          <Pressable
            onPress={() => router.push("/(tabs)/create-memo")}
            className="absolute bottom-6 right-6 h-14 px-5 rounded-full bg-primary flex-row items-center gap-2 shadow-lg active:scale-95 z-50"
            role="button"
            accessibilityLabel="Create New Memo"
          >
            <PenLine size={18} className="text-primary-foreground" />
            <Text className="text-primary-foreground font-bold text-sm">
              New Memo
            </Text>
          </Pressable>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
