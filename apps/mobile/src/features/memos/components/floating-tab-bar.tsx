import { Pressable, View } from "react-native";
import { Clock, CreditCard, Layers, Settings } from "@/components/icons";

export type MemosTab = "memos" | "history" | "workspaces" | "settings";

interface FloatingTabBarProps {
  activeTab?: MemosTab;
  onTabChange?: (tab: MemosTab) => void;
}

export function FloatingTabBar({
  activeTab = "memos",
  onTabChange,
}: FloatingTabBarProps) {
  return (
    <View className="absolute bottom-6 left-6 right-6 items-center pointer-events-box-none">
      <View className="w-full max-w-xs h-16 rounded-full bg-black dark:bg-card border border-white/10 dark:border-border/80 shadow-2xl shadow-black/40 flex-row items-center justify-between px-3">
        {/* Tab 1: Memos / Cards (Active) */}
        <Pressable
          onPress={() => onTabChange?.("memos")}
          className={`h-11 w-11 rounded-full items-center justify-center transition-all ${
            activeTab === "memos"
              ? "bg-white dark:bg-foreground shadow-md shadow-black/20"
              : "active:bg-neutral-800"
          }`}
          role="tab"
          accessibilityLabel="Memos Dashboard"
          accessibilityState={{ selected: activeTab === "memos" }}
        >
          <CreditCard
            size={18}
            className={
              activeTab === "memos"
                ? "text-black dark:text-background"
                : "text-neutral-400"
            }
          />
        </Pressable>

        {/* Tab 2: History / Timeline */}
        <Pressable
          onPress={() => onTabChange?.("history")}
          className={`h-11 w-11 rounded-full items-center justify-center transition-all ${
            activeTab === "history"
              ? "bg-white dark:bg-foreground shadow-md shadow-black/20"
              : "active:bg-neutral-800"
          }`}
          role="tab"
          accessibilityLabel="Memo History"
          accessibilityState={{ selected: activeTab === "history" }}
        >
          <Clock
            size={20}
            className={
              activeTab === "history"
                ? "text-black dark:text-background"
                : "text-neutral-400"
            }
          />
        </Pressable>

        {/* Tab 3: Workspaces / Layers */}
        <Pressable
          onPress={() => onTabChange?.("workspaces")}
          className={`h-11 w-11 rounded-full items-center justify-center transition-all ${
            activeTab === "workspaces"
              ? "bg-white dark:bg-foreground shadow-md shadow-black/20"
              : "active:bg-neutral-800"
          }`}
          role="tab"
          accessibilityLabel="Departments and Workspaces"
          accessibilityState={{ selected: activeTab === "workspaces" }}
        >
          <Layers
            size={20}
            className={
              activeTab === "workspaces"
                ? "text-black dark:text-background"
                : "text-neutral-400"
            }
          />
        </Pressable>

        {/* Tab 4: Settings */}
        <Pressable
          onPress={() => onTabChange?.("settings")}
          className={`h-11 w-11 rounded-full items-center justify-center transition-all ${
            activeTab === "settings"
              ? "bg-white dark:bg-foreground shadow-md shadow-black/20"
              : "active:bg-neutral-800"
          }`}
          role="tab"
          accessibilityLabel="Settings"
          accessibilityState={{ selected: activeTab === "settings" }}
        >
          <Settings
            size={20}
            className={
              activeTab === "settings"
                ? "text-black dark:text-background"
                : "text-neutral-400"
            }
          />
        </Pressable>
      </View>
    </View>
  );
}

