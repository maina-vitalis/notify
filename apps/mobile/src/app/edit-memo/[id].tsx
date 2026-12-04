import { useLocalSearchParams } from "expo-router";
import { EditMemoScreen } from "@/features/memos/screens/edit-memo-screen";

export default function EditMemoRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditMemoScreen id={id} />;
}
