import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { Badge } from "@/components/ui/badge";
import { CloudOff, HardDrive, RotateCw } from "@/components/icons";
import type { StorageSettings } from "../types";

interface StorageSyncCardProps {
  storage: StorageSettings;
  onClearCache?: () => void;
  onForceSync?: () => void;
}

export function StorageSyncCard({
  storage,
  onClearCache,
  onForceSync,
}: StorageSyncCardProps) {
  return (
    <View className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-sm shadow-black/5 gap-3.5">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-3">
          <View className="h-10 w-10 rounded-2xl bg-secondary items-center justify-center border border-border/70">
            <HardDrive size={20} className="text-foreground" />
          </View>
          <View>
            <Text className="text-sm font-bold text-foreground tracking-tight">
              Local Cache & Offline Data
            </Text>
            <Text className="text-xs text-muted-foreground mt-0.5">
              Available when network is unreachable
            </Text>
          </View>
        </View>

        <Badge variant="secondary" className="px-2 py-0.5">
          <Text className="text-[10px] font-bold text-secondary-foreground">
            {storage.cacheSizeMb}
          </Text>
        </Badge>
      </View>

      <View className="rounded-2xl bg-secondary/40 border border-border/40 p-3 flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <CloudOff size={15} className="text-muted-foreground" />
          <Text className="text-xs font-semibold text-foreground">
            {storage.cachedMemosCount} Memos stored offline
          </Text>
        </View>

        <View className="flex-row items-center gap-1.5">
          <View className="h-2 w-2 rounded-full bg-emerald-500" />
          <Text className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            Synchronized
          </Text>
        </View>
      </View>

      <View className="flex-row items-center gap-2 pt-0.5">
        <Pressable
          onPress={onForceSync}
          className="flex-1 rounded-xl bg-secondary py-2.5 flex-row items-center justify-center gap-1.5 active:bg-secondary/70 border border-border/60"
          role="button"
          accessibilityLabel="Force sync with server"
        >
          <RotateCw size={13} className="text-foreground" />
          <Text className="text-xs font-bold text-foreground">
            Sync Now
          </Text>
        </Pressable>

        <Pressable
          onPress={onClearCache}
          className="flex-1 rounded-xl bg-destructive/10 py-2.5 items-center justify-center active:bg-destructive/20 border border-destructive/20"
          role="button"
          accessibilityLabel="Clear local cache"
        >
          <Text className="text-xs font-bold text-destructive">
            Clear Cache
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

