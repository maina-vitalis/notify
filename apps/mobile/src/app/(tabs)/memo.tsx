import { MemosDashboardScreen } from "@/features/memos";
import { router } from "expo-router";

export default function MemosTab() {
  return (
    <MemosDashboardScreen
      onMemoPress={(memo) => {
        router.push(`/memo/${memo.id}`);
      }}
      onProfilePress={() => {
        router.push("/(tabs)/settings");
      }}
    />
  );
}
