import { useLocalSearchParams } from "expo-router";
import { MemoStatsScreen } from "@/features/memos/screens/memo-stats-screen";

export default function MemoStatsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <MemoStatsScreen id={id} />;
}
