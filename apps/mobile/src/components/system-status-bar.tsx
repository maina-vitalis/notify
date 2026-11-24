import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "react-native";

export function SystemStatusBar() {
  const colorScheme = useColorScheme();

  return (
    <StatusBar style={colorScheme === "dark" ? "dark" : "light"} animated />
  );
}
