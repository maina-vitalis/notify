import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  return (
    <SafeAreaView className="bg-red-500 flex-1 justify-center items-center">
      <Text className="text-white font-sm text-[24px]">Hello World!</Text>
    </SafeAreaView>
  );
}
