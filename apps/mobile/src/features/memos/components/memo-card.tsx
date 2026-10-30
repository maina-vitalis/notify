import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { ChevronRight, Paperclip, PenLine } from "@/components/icons";
import type { Memo } from "../types";

interface MemoCardProps {
  memo: Memo;
  onPress?: (memo: Memo) => void;
  onSign?: (memo: Memo) => void;
}

export function MemoCard({ memo, onPress, onSign }: MemoCardProps) {
  return (
    <Pressable
      onPress={() => onPress?.(memo)}
      className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-sm shadow-black/5 gap-3 active:border-foreground/30 transition-all"
      role="button"
      accessibilityLabel={`Memo: ${memo.title}`}
    >
      {/* Top Header Tags */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          {/* Priority Pill */}
          {memo.priority === "critical" ? (
            <View className="flex-row items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-500/10 border border-red-500/20">
              <View className="h-1.5 w-1.5 rounded-full bg-red-500" />
              <Text className="text-[10px] font-black uppercase tracking-wider text-red-600 dark:text-red-400">
                Critical
              </Text>
            </View>
          ) : (
            <View className="px-2.5 py-0.5 rounded-full bg-secondary border border-border/40">
              <Text className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Routine
              </Text>
            </View>
          )}

          {/* Date Label */}
          <Text className="text-xs font-medium text-muted-foreground">
            {memo.date}
          </Text>
        </View>

        {/* Right Metadata Badge: Attachment or Category */}
        {memo.attachment ? (
          <View className="flex-row items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary border border-border/40">
            <Paperclip size={11} className="text-muted-foreground" />
            <Text className="text-[11px] font-medium text-muted-foreground">
              {memo.attachment.type
                ? `${memo.attachment.type} (${memo.attachment.size})`
                : memo.attachment.size}
            </Text>
          </View>
        ) : memo.category ? (
          <View className="px-2.5 py-0.5 rounded-full bg-secondary border border-border/40">
            <Text className="text-[11px] font-semibold text-secondary-foreground">
              {memo.category}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Title */}
      <Text className="text-base font-bold text-foreground leading-snug tracking-tight">
        {memo.title}
      </Text>

      {/* Excerpt */}
      <Text
        numberOfLines={2}
        className="text-xs text-muted-foreground leading-relaxed -mt-0.5"
      >
        {memo.excerpt}
      </Text>

      {/* Footer Row: Author & Action Button */}
      <View className="flex-row items-center justify-between pt-1">
        {/* Author Avatar & Name */}
        <View className="flex-row items-center gap-2.5">
          <View className="h-8 w-8 rounded-full bg-secondary border border-border/60 items-center justify-center">
            <Text className="text-xs font-bold text-foreground">
              {memo.author.initials}
            </Text>
          </View>
          <Text className="text-xs font-bold text-foreground">
            {memo.author.name}
          </Text>
        </View>

        {/* Action: Sign Button or Chevron */}
        {memo.requiresSignature && !memo.isSigned ? (
          <Pressable
            onPress={() => onSign?.(memo)}
            className="flex-row items-center gap-1.5 px-4 py-1.5 rounded-full bg-foreground shadow-sm shadow-black/10 active:opacity-90"
            role="button"
            accessibilityLabel={`Sign memo ${memo.title}`}
          >
            <PenLine size={12} className="text-background" />
            <Text className="text-xs font-bold text-background">Sign</Text>
          </Pressable>
        ) : (
          <View className="h-8 w-8 rounded-full bg-secondary border border-border/50 items-center justify-center">
            <ChevronRight size={16} className="text-muted-foreground" />
          </View>
        )}
      </View>
    </Pressable>
  );
}

