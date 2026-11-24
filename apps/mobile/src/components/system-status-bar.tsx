import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "nativewind";

export function SystemStatusBar() {
  const { colorScheme } = useColorScheme();

  return (
    <StatusBar style={colorScheme === "dark" ? "dark" : "light"} animated />
  );
}
