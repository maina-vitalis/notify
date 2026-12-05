import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";
import {
  ListFilter,
  PenLine,
  RotateCw,
  Search,
  SlidersHorizontal,
} from "@/components/icons";
import { MemosHeader } from "../components/memos-header";
import { StatCards } from "../components/stat-cards";
import { MemoCard } from "../components/memo-card";
import type { Memo } from "../types";
import { router } from "expo-router";
import { useMemoPermissions } from "../hooks/use-memo-permissions";
import {
  useMarkMemoRead,
  useMemoList,
  useMemoListStats,
  useSentMemos,
} from "../hooks/use-memos";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";
import { getInitials } from "../api/memos.api";
import { cn } from "@/lib/utils";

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
  const user = useMobileAuthStore((s) => s.user);
  const institution = useMobileAuthStore((s) => s.institution);
  const { mutate: sendReadReceipt } = useMarkMemoRead();
  const [view, setView] = useState<"inbox" | "sent">("inbox");
  const inboxQuery = useMemoList();
  const sentQuery = useSentMemos(canCreateMemo);

  const isSentView = view === "sent" && canCreateMemo;
  const activeQuery = isSentView ? sentQuery : inboxQuery;

  const {
    data: memos = [],
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
  } = activeQuery;
  const stats = useMemoListStats(memos);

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
    onSignMemo?.(targetMemo);
    sendReadReceipt(targetMemo.id);
  };

  const switchView = (next: "inbox" | "sent") => {
    setView(next);
    setFilterMode("all"); //inbox filters (unread / need sign) don't apply to sent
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
            {/* 1. Header (Avatar, Workspace Name, Search Action) */}
            <MemosHeader
              initials={getInitials(user?.name ?? "")}
              workspaceName={institution?.name ?? "Notify"}
              onProfilePress={onProfilePress}
              onSearchPress={() => {}}
            />

            {/* 2. Search Bar with Controls */}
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

            {/* Inbox | Sent toggle (senders only) */}
            {canCreateMemo ? (
              <View className="flex-row rounded-2xl border border-border/80 bg-card p-1 shadow-sm shadow-black/5">
                {(["inbox", "sent"] as const).map((option) => {
                  const isActive = (option === "sent") === isSentView;
                  return (
                    <Pressable
                      key={option}
                      onPress={() => switchView(option)}
                      className={cn(
                        "flex-1 items-center rounded-xl py-2",
                        isActive ? "bg-primary" : "active:bg-secondary",
                      )}
                      role="tab"
                      accessibilityState={{ selected: isActive }}
                    >
                      <Text
                        className={cn(
                          "text-xs font-bold",
                          isActive
                            ? "text-primary-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        {option === "inbox" ? "Inbox" : "Sent"}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}

            {/* 3. Metric Cards (Unread, Need Sign, All Memos) */}
            {!isSentView ? (
              <StatCards
                stats={stats}
                selectedFilter={filterMode}
                onFilterChange={(filter) => {
                  setFilterMode((prev) => (prev === filter ? "all" : filter));
                }}
              />
            ) : null}

            {/* 4. Recent Memos Section Header */}
            <View className="flex-row items-center justify-between pt-3 pb-1">
              <View className="flex-row items-center gap-2.5">
                <Text className="text-xl font-bold tracking-tight text-foreground">
                  {isSentView ? "Sent Memos" : "Recent Memos"}
                </Text>
                <View className="px-2.5 py-0.5 rounded-full bg-secondary border border-border/40">
                  <Text className="text-xs font-semibold text-secondary-foreground">
                    {filteredMemos.length} latest
                  </Text>
                </View>
              </View>

              {/* Filter Button */}
              {!isSentView ? (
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
              ) : null}
            </View>

            {/* 5. Memos List */}
            <View className="gap-3.5">
              {isPending ? (
                <View className="rounded-3xl border border-border/70 bg-card p-8 items-center justify-center my-4 gap-3">
                  <ActivityIndicator size="small" />
                  <Text className="text-sm text-muted-foreground">
                    Loading memos...
                  </Text>
                </View>
              ) : isError ? (
                <View className="rounded-3xl border border-destructive/25 bg-destructive/5 p-6 items-center justify-center my-4 gap-3">
                  <Text className="text-sm font-semibold text-destructive text-center">
                    {error instanceof Error
                      ? error.message
                      : "Failed to load memos."}
                  </Text>
                  <Pressable
                    onPress={() => refetch()}
                    className="flex-row items-center gap-2 px-4 py-2 rounded-full bg-destructive/10 border border-destructive/25 active:opacity-80"
                    role="button"
                    accessibilityLabel="Retry loading memos"
                  >
                    <RotateCw size={14} className="text-destructive" />
                    <Text className="text-xs font-bold text-destructive">
                      Try Again
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <>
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
                        {memos.length === 0
                          ? "No memos yet"
                          : "No memos match your filter"}
                      </Text>
                      <Text className="text-xs text-muted-foreground mt-1 text-center">
                        {memos.length === 0
                          ? isSentView
                            ? "Memos you send will appear here."
                            : "Memos published to you will appear here."
                          : "Try adjusting your search query or reset the filter."}
                      </Text>
                    </View>
                  ) : null}

                  {isRefetching && memos.length > 0 ? (
                    <ActivityIndicator
                      size="small"
                      className="mt-1 self-center"
                    />
                  ) : null}
                </>
              )}
            </View>
          </View>
        </ScrollView>

        {/* Floating Action Button (FAB) */}
        {canCreateMemo && (
          <Pressable
            onPress={() => router.push("/create-memo")}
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
