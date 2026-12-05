import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import {
  Check,
  ChevronRight,
  Clock,
  Paperclip,
  PenLine,
} from "@/components/icons";
import { cn } from "@/lib/utils";
import type { Memo } from "../types";

interface MemoCardProps {
  memo: Memo;
  onPress?: (memo: Memo) => void;
  onSign?: (memo: Memo) => void;
}

export function MemoCard({ memo, onPress, onSign }: MemoCardProps) {
  const isUrgent = memo.priority === "urgent";

  return (
    <View
      className={cn(
        "rounded-3xl border bg-card p-4 sm:p-5 shadow-sm shadow-black/5 gap-3.5",
        memo.isUnread
          ? "border-border border-l-4 border-l-blue-600 dark:border-l-blue-400"
          : "border-border/80",
      )}
    >
      {/* 1. Clickable Card Body: Header, Title, Excerpt, Attachment */}
      <Pressable
        onPress={() => onPress?.(memo)}
        className="gap-3.5 active:opacity-90"
        role="button"
        accessibilityLabel={`Memo: ${memo.title}`}
      >
        {/* Official Header: Department / Tag & Priority / Date */}
        <View className="flex-row items-start justify-between gap-2">
          {/* flex-1 caps the badges' width so they wrap instead of pushing the date off-screen */}
          <View className="flex-1 flex-row items-center gap-2 flex-wrap">
            {/* Department / Category Tag */}
            {memo.category ? (
              <View className="px-2.5 py-0.5 rounded-md bg-secondary border border-border/50">
                <Text className="text-[11px] font-bold tracking-tight text-foreground uppercase">
                  {memo.category}
                </Text>
              </View>
            ) : null}

            {/* Priority Pill */}
            {isUrgent ? (
              <View className="flex-row items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-red-500/10 border border-red-500/25">
                <View className="h-1.5 w-1.5 rounded-full bg-red-500" />
                <Text className="text-[10px] font-black uppercase tracking-wider text-red-600 dark:text-red-400">
                  Urgent Directive
                </Text>
              </View>
            ) : memo.priority === "low" ? (
              <View className="px-2 py-0.5 rounded-md bg-secondary/70 border border-border/40">
                <Text className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  For Your Information
                </Text>
              </View>
            ) : (
              <View className="px-2 py-0.5 rounded-md bg-secondary/70 border border-border/40">
                <Text className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Routine
                </Text>
              </View>
            )}

            {/* Unread indicator badge */}
            {memo.isUnread ? (
              <View className="px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20">
                <Text className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                  Unread
                </Text>
              </View>
            ) : null}

            {/* Edited badge (both views) */}
            {memo.isEdited ? (
              <View className="px-2 py-0.5 rounded-md bg-secondary/70 border border-border/40">
                <Text className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Edited
                </Text>
              </View>
            ) : null}

            {/* Draft badge (sent view) */}
            {memo.status === "draft" ? (
              <View className="px-2 py-0.5 rounded-md bg-violet-500/10 border border-violet-500/25">
                <Text className="text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-400">
                  Draft
                </Text>
              </View>
            ) : null}

            {/* Archived badge (sent view) */}
            {memo.status === "archived" ? (
              <View className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25">
                <Text className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Archived
                </Text>
              </View>
            ) : null}

            {/* Read count (sent view) */}
            {memo.readCount !== undefined && memo.status !== "draft" ? (
              <View className="flex-row items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20">
                <Check
                  size={10}
                  className="text-emerald-600 dark:text-emerald-400"
                />
                <Text className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {memo.readCount} read
                </Text>
              </View>
            ) : null}
          </View>

          {/* Date with Clock Icon (shrink-0: never squeezed by the badges) */}
          <View className="shrink-0 flex-row items-center gap-1">
            <Clock size={11} className="text-muted-foreground" />
            <Text className="text-xs font-medium text-muted-foreground">
              {memo.date}
            </Text>
          </View>
        </View>

        {/* Directive Title & Excerpt */}
        <View className="gap-1">
          <Text className="text-base font-bold text-foreground leading-snug tracking-tight">
            {memo.title}
          </Text>
          <Text
            numberOfLines={2}
            className="text-xs text-muted-foreground leading-relaxed mt-0.5"
          >
            {memo.excerpt}
          </Text>
        </View>

        {/* Attachment indicator (if attached) */}
        {memo.attachment ? (
          <View className="flex-row items-center self-start gap-1.5 px-2.5 py-1 rounded-lg bg-secondary/80 border border-border/50">
            <Paperclip size={12} className="text-muted-foreground" />
            <Text className="text-[11px] font-medium text-muted-foreground">
              {memo.attachment.name ||
                (memo.attachment.type
                  ? `${memo.attachment.type} (${memo.attachment.size})`
                  : memo.attachment.size)}
            </Text>
          </View>
        ) : null}
      </Pressable>

      {/* 2. Footer: Originating Officer & Signature Action (Sibling to card body, NOT nested) */}
      <View className="flex-row items-center justify-between pt-1 border-t border-border/40">
        {/* Author Avatar & Office */}
        <Pressable
          onPress={() => onPress?.(memo)}
          className="flex-row items-center gap-2.5 flex-1 mr-2 active:opacity-80"
          role="button"
          accessibilityLabel={`View author ${memo.author.name}`}
        >
          <View className="h-8 w-8 rounded-full bg-secondary border border-border/70 items-center justify-center">
            <Text className="text-xs font-bold text-foreground">
              {memo.author.initials}
            </Text>
          </View>
          <View className="flex-1">
            <Text
              numberOfLines={1}
              className="text-xs font-bold text-foreground"
            >
              {memo.author.name}
            </Text>
            {memo.author.department ? (
              <Text
                numberOfLines={1}
                className="text-[10px] text-muted-foreground font-medium"
              >
                {memo.author.department}
              </Text>
            ) : null}
          </View>
        </Pressable>

        {/* Action: Sign Button, Signed Stamp, or Chevron */}
        {memo.requiresSignature && !memo.isSigned ? (
          <Pressable
            onPress={() => onSign?.(memo)}
            className="flex-row items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-foreground shadow-sm shadow-black/10 active:scale-95"
            role="button"
            accessibilityLabel={`Sign memo ${memo.title}`}
          >
            <PenLine size={12} className="text-background" />
            <Text className="text-xs font-bold text-background">Sign</Text>
          </Pressable>
        ) : memo.isSigned ? (
          <View className="flex-row items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <Check
              size={11}
              className="text-emerald-600 dark:text-emerald-400"
            />
            <Text className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Signed
            </Text>
          </View>
        ) : (
          <Pressable
            onPress={() => onPress?.(memo)}
            className="h-7 w-7 rounded-full bg-secondary/80 border border-border/50 items-center justify-center active:opacity-70"
            role="button"
            accessibilityLabel="View memo details"
          >
            <ChevronRight size={14} className="text-muted-foreground" />
          </Pressable>
        )}
      </View>
    </View>
  );
}
