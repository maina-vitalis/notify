import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { Layers, Mail, PenLine } from "@/components/icons";
import { cn } from "@/lib/utils";
import type { WorkspaceStats } from "../types";

interface StatCardsProps {
  stats: WorkspaceStats;
  selectedFilter?: "all" | "unread" | "needSign";
  onFilterChange?: (filter: "all" | "unread" | "needSign") => void;
}

export function StatCards({
  stats,
  selectedFilter = "all",
  onFilterChange,
}: StatCardsProps) {
  const cards = [
    {
      key: "all" as const,
      label: "All Memos",
      count: stats.totalCount,
      tag: "TOTAL",
      tagColor: "bg-secondary text-muted-foreground border-border/40",
      icon: <Layers size={15} className="text-foreground" />,
      iconBg: "bg-secondary border-border/60",
    },
    {
      key: "unread" as const,
      label: "Unread",
      count: stats.unreadCount,
      tag: "NEW",
      tagColor:
        "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
      icon: <Mail size={15} className="text-blue-600 dark:text-blue-400" />,
      iconBg: "bg-blue-500/10 border-blue-500/20",
    },
    {
      key: "needSign" as const,
      label: "Need Sign",
      count: stats.needSignCount,
      tag: "ACTION",
      tagColor:
        "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
      icon: (
        <PenLine size={15} className="text-amber-600 dark:text-amber-400" />
      ),
      iconBg: "bg-amber-500/10 border-amber-500/20",
    },
  ];

  return (
    <View className="flex-row items-stretch gap-2.5 sm:gap-3">
      {cards.map((card) => {
        const isSelected = selectedFilter === card.key;
        return (
          <Pressable
            key={card.key}
            onPress={() => onFilterChange?.(card.key)}
            className={cn(
              "flex-1 rounded-3xl p-3 sm:p-3.5 border justify-between min-h-[104px] active:scale-[0.98]",
              isSelected
                ? "bg-card border-foreground/90 shadow-md shadow-black/10 ring-1 ring-foreground/20"
                : "bg-card/75 border-border/70 shadow-sm shadow-black/5",
            )}
            role="button"
            accessibilityLabel={`${card.label}: ${card.count}`}
            accessibilityState={{ selected: isSelected }}
          >
            {/* Top row: Icon & Tag */}
            <View className="flex-row items-center justify-between">
              <View
                className={cn(
                  "h-8 w-8 rounded-xl items-center justify-center border",
                  card.iconBg,
                )}
              >
                {card.icon}
              </View>
              <View
                className={cn(
                  "px-1.5 py-0.5 rounded-md border",
                  card.tagColor,
                )}
              >
                <Text className="text-[9px] font-black tracking-wider uppercase">
                  {card.tag}
                </Text>
              </View>
            </View>

            {/* Bottom Section: Count & Label */}
            <View className="mt-2.5 gap-0.5">
              <Text className="text-2xl font-black tracking-tight text-foreground">
                {card.count}
              </Text>
              <View className="flex-row items-center gap-1.5">
                <Text
                  className={cn(
                    "text-xs font-semibold tracking-tight",
                    isSelected
                      ? "text-foreground font-bold"
                      : "text-muted-foreground",
                  )}
                >
                  {card.label}
                </Text>
                {isSelected ? (
                  <View className="h-1.5 w-1.5 rounded-full bg-foreground" />
                ) : null}
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
