import { MemosDashboardScreen } from "@/features/memos";
import { router } from "expo-router";

export default function HomeScreen() {
  return (
    <MemosDashboardScreen
      onMemoPress={(memo) => {
        console.log("Selected memo:", memo.title);
      }}
      onSignMemo={(memo) => {
        console.log("Signed memo:", memo.title);
      }}
      onProfilePress={() => {
        router.push("/(auth)/sign-in");
      }}
    />
  );
}
