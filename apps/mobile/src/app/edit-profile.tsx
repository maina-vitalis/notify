import { EditNameScreen } from "@/features/settings";
import { router } from "expo-router";

export default function EditProfileRoute() {
  return <EditNameScreen onDone={() => router.back()} />;
}
