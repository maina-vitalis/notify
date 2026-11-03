import { Pressable, View } from "react-native";
import { Text } from "@/components/ui/text";
import { Badge } from "@/components/ui/badge";
import { Building, ChevronRight, Layers } from "@/components/icons";
import type { WorkspaceSettings } from "../types";

interface WorkspaceCardProps {
  workspace: WorkspaceSettings;
  onSwitchWorkspace?: () => void;
}

export function WorkspaceCard({
  workspace,
  onSwitchWorkspace,
}: WorkspaceCardProps) {
  return (
    <Pressable
      onPress={onSwitchWorkspace}
      className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-sm shadow-black/5 active:bg-secondary/20"
      role="button"
      accessibilityLabel={`Active workspace: ${workspace.name}`}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-3 flex-1 mr-2">
          <View className="h-11 w-11 rounded-2xl bg-secondary items-center justify-center border border-border/70">
            <Building size={20} className="text-foreground" />
          </View>

          <View className="flex-1">
            <View className="flex-row items-center gap-2">
              <Text className="text-[10px] uppercase font-bold tracking-[0.16em] text-muted-foreground">
                Active Organization
              </Text>
              <Badge variant="outline" className="px-1.5 py-0 h-4 border-border/70">
                <Text className="text-[9px] font-bold text-muted-foreground">
                  {workspace.code}
                </Text>
              </Badge>
            </View>

            <Text className="text-base font-bold text-foreground tracking-tight mt-0.5">
              {workspace.name}
            </Text>

            <Text className="text-xs text-muted-foreground mt-0.5" numberOfLines={1}>
              {workspace.campus}
            </Text>
          </View>
        </View>

        <View className="h-8 w-8 rounded-full bg-secondary items-center justify-center">
          <ChevronRight size={16} className="text-muted-foreground" />
        </View>
      </View>

      <View className="mt-3.5 pt-3 border-t border-border/60 flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5">
          <Layers size={13} className="text-muted-foreground" />
          <Text className="text-xs font-medium text-muted-foreground">
            {workspace.memberCount} active faculty & staff
          </Text>
        </View>

        <Text className="text-xs font-bold text-primary">
          Switch Workspace →
        </Text>
      </View>
    </Pressable>
  );
}

