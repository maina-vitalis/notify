import { useEffect } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { useLocalSearchParams, router, Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";
import { BookmarkCheck, PenLine, RotateCw, Bookmark } from "@/components/icons";
import {
  useDeleteDraft,
  useMarkMemoRead,
  useMemoDetail,
  usePublishDraft,
  useSetMemoArchived,
  useToggleSaveMemo,
} from "@/features/memos/hooks/use-memos";
import { formatMemoDate, getInitials } from "@/features/memos/api/memos.api";
import type { ApiMemo } from "@/features/memos/types";
import { cn } from "@/lib/utils";
import { useMobileAuthStore } from "@/lib/zustand-store/auth-store";
import { Button } from "@/components/ui/button";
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

function PriorityPill({ priority }: { priority: ApiMemo["priority"] }) {
  if (priority === "urgent") {
    return (
      <View className="flex-row items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-red-500/10 border border-red-500/25">
        <View className="h-1.5 w-1.5 rounded-full bg-red-500" />
        <Text className="text-[10px] font-black uppercase tracking-wider text-red-600 dark:text-red-400">
          Urgent
        </Text>
      </View>
    );
  }

  return (
    <View className="px-2 py-0.5 rounded-md bg-secondary/70 border border-border/40">
      <Text className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {priority === "low" ? "For Your Information" : "Routine"}
      </Text>
    </View>
  );
}

//Draft actions dialog
function DraftActions({ memo }: { memo: ApiMemo }) {
  const publish = usePublishDraft();
  const remove = useDeleteDraft();
  const busy = publish.isPending || remove.isPending;
  const failure = publish.error ?? remove.error;

  return (
    <>
      <View className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/25">
        <Text className="text-xs text-violet-700 dark:text-violet-400">
          This is a draft. Only you can see it until it is published.
        </Text>
      </View>

      <Button
        variant="outline"
        disabled={busy}
        onPress={() => router.push(`/edit-memo/${memo.id}`)}
      >
        <Text>Edit Draft</Text>
      </Button>

      <Button disabled={busy} onPress={() => publish.mutate(memo.id)}>
        <Text className="text-primary-foreground font-semibold">
          {publish.isPending ? "Publishing..." : "Publish Now"}
        </Text>
      </Button>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="outline" disabled={busy}>
            <Text className="text-destructive">
              {remove.isPending ? "Deleting..." : "Delete Draft"}
            </Text>
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="max-w-[340px] rounded-3xl p-6">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this draft?</AlertDialogTitle>
            <AlertDialogDescription>
              The draft will be permanently removed. This can&rsquo;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row gap-2.5 mt-2">
            <AlertDialogCancel className="flex-1">
              <Text>Cancel</Text>
            </AlertDialogCancel>
            <AlertDialogAction
              className="flex-1 bg-destructive"
              onPress={() =>
                remove.mutate(memo.id, { onSuccess: () => router.back() })
              }
            >
              <Text>Delete</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {failure instanceof Error ? (
        <Text className="text-xs text-destructive text-center">
          {failure.message}
        </Text>
      ) : null}
    </>
  );
}

/** Header bookmark; flips instantly and rolls back if the request fails. */
function SaveMemoButton({ memo }: { memo: ApiMemo }) {
  const toggleSave = useToggleSaveMemo();
  const saved = memo.isSaved ?? false;
  const Icon = saved ? BookmarkCheck : Bookmark;

  return (
    <Pressable
      onPress={() => toggleSave.mutate({ id: memo.id, saved: !saved })}
      disabled={toggleSave.isPending}
      hitSlop={10}
      className="p-1.5 rounded-full active:bg-secondary"
      role="button"
      accessibilityLabel={saved ? "Remove from saved" : "Save memo"}
      accessibilityState={{ selected: saved }}
    >
      <Icon size={20} className={saved ? "text-primary" : "text-foreground"} />
    </Pressable>
  );
}

export default function MemoDetailsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: memo, isPending, isError, error, refetch } = useMemoDetail(id);

  const { mutate: sendReadReceipt } = useMarkMemoRead();
  const userId = useMobileAuthStore((s) => s.user?.id);
  const isAuthor = !!memo && memo.authorId === userId;
  const canEdit =
    isAuthor && memo.status !== "archived" && memo.status !== "draft";
  const setArchived = useSetMemoArchived();

  useEffect(() => {
    if (memo?.id) {
      sendReadReceipt(memo.id);
    }
  }, [memo?.id, sendReadReceipt]);

  const paragraphs = memo?.content
    ? memo.content
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <SafeAreaView
      className="bg-background flex-1"
      edges={["bottom", "left", "right"]}
    >
      <Stack.Screen
        options={{
          headerRight: () =>
            memo?.status === "published" ? (
              <SaveMemoButton memo={memo} />
            ) : null,
        }}
      />

      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        className="px-5 pt-3"
        showsVerticalScrollIndicator={false}
      >
        <View className="max-w-md w-full mx-auto gap-4">
          {isPending ? (
            <View className="rounded-3xl border border-border/70 bg-card p-8 items-center justify-center gap-3">
              <ActivityIndicator size="small" />
              <Text className="text-sm text-muted-foreground">
                Loading memo...
              </Text>
            </View>
          ) : isError || !memo ? (
            <View className="rounded-3xl border border-destructive/25 bg-destructive/5 p-6 items-center justify-center gap-3">
              <Text className="text-sm font-semibold text-destructive text-center">
                {error instanceof Error
                  ? error.message
                  : "This memo is unavailable."}
              </Text>
              <Pressable
                onPress={() => refetch()}
                className="flex-row items-center gap-2 px-4 py-2 rounded-full bg-destructive/10 border border-destructive/25 active:opacity-80"
                role="button"
                accessibilityLabel="Retry loading memo"
              >
                <RotateCw size={14} className="text-destructive" />
                <Text className="text-xs font-bold text-destructive">
                  Try Again
                </Text>
              </Pressable>
            </View>
          ) : (
            <>
              {/* Meta: priority + date */}
              <View className="flex-row items-center justify-between gap-2">
                <PriorityPill priority={memo.priority} />
                <View className="flex-row items-center gap-1">
                  <Text className="text-xs font-medium text-muted-foreground">
                    {formatMemoDate(memo.createdAt)}
                    {memo.editedAt ? " · Edited" : ""}
                  </Text>
                </View>
              </View>

              {/* Title */}
              <Text className="text-2xl font-bold text-foreground leading-snug tracking-tight">
                {memo.title}
              </Text>

              {/* Author row */}
              <View className="flex-row items-center gap-2.5 pt-1">
                <View className="h-9 w-9 rounded-full bg-secondary border border-border/70 items-center justify-center">
                  <Text className="text-xs font-bold text-foreground">
                    {getInitials(memo.author?.name ?? "Unknown sender")}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text
                    numberOfLines={1}
                    className="text-sm font-bold text-foreground"
                  >
                    {memo.author?.name ?? "Unknown sender"}
                  </Text>
                  <Text className="text-[11px] text-muted-foreground font-medium">
                    {memo.senderRoleSnapShot
                      .replace(/_/g, " ")
                      .replace(/\b\w/g, (c) => c.toUpperCase())}
                  </Text>
                </View>
                {canEdit ? (
                  <Pressable
                    onPress={() => router.push(`/edit-memo/${memo.id}`)}
                    className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border border-border/80 bg-card active:bg-secondary"
                    role="button"
                    accessibilityLabel="Edit memo"
                  >
                    <PenLine size={12} className="text-foreground" />
                    <Text className="text-xs font-semibold text-foreground">
                      Edit
                    </Text>
                  </Pressable>
                ) : null}
              </View>

              {/* Content */}
              <View className="gap-3 pt-2 border-t border-border/40">
                {paragraphs.map((paragraph, index) => (
                  <Text
                    key={index}
                    className={cn(
                      "text-sm text-foreground leading-relaxed",
                      index === 0 && "pt-3",
                    )}
                  >
                    {paragraph}
                  </Text>
                ))}

                {paragraphs.length === 0 ? (
                  <Text className="text-sm text-muted-foreground italic pt-3">
                    No content yet.
                  </Text>
                ) : null}
              </View>

              {/* Manage (author only) */}
              {isAuthor ? (
                <View className="gap-3 pt-4 mt-2 border-t border-border/40">
                  {memo.status === "draft" ? (
                    <DraftActions memo={memo} />
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        onPress={() => router.push(`/memo-stats/${memo.id}`)}
                      >
                        <Text>See who read it</Text>
                      </Button>

                      {memo.status === "archived" ? (
                        <>
                          <View className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25">
                            <Text className="text-xs text-amber-700 dark:text-amber-400">
                              This memo is archived. Recipients can no longer
                              see or open it.
                            </Text>
                          </View>
                          <Button
                            variant="outline"
                            disabled={setArchived.isPending}
                            onPress={() =>
                              setArchived.mutate({
                                id: memo.id,
                                archived: false,
                              })
                            }
                          >
                            <Text>
                              {setArchived.isPending
                                ? "Restoring..."
                                : "Restore Memo"}
                            </Text>
                          </Button>
                        </>
                      ) : (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              disabled={setArchived.isPending}
                            >
                              <Text>
                                {setArchived.isPending
                                  ? "Archiving..."
                                  : "Archive Memo"}
                              </Text>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="max-w-[340px] rounded-3xl p-6">
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Archive this memo?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                Recipients will no longer see it in their inbox
                                or be able to open it. Read receipts are kept,
                                and you can restore it any time from your Sent
                                memos.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter className="flex-row gap-2.5 mt-2">
                              <AlertDialogCancel className="flex-1">
                                <Text>Cancel</Text>
                              </AlertDialogCancel>
                              <AlertDialogAction
                                className="flex-1"
                                onPress={() =>
                                  setArchived.mutate({
                                    id: memo.id,
                                    archived: true,
                                  })
                                }
                              >
                                <Text>Archive</Text>
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </>
                  )}

                  {setArchived.error instanceof Error ? (
                    <Text className="text-xs text-destructive text-center">
                      {setArchived.error.message}
                    </Text>
                  ) : null}
                </View>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
