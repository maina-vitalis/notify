import { Bell, Bookmark, FileCheck } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Image } from "expo-image";
import { router } from "expo-router";
import { LucideIcon } from "lucide-react-native";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const HIGHLIGHTS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Bell,
    title: "Urgent alerts",
    body: "Critical memos reach you as push notifications.",
  },
  {
    icon: FileCheck,
    title: "Read receipts",
    body: "Senders see exactly who has read their memo.",
  },
  {
    icon: Bookmark,
    title: "Save what matters",
    body: "Bookmark memos to find them again in seconds.",
  },
];

export function WelcomeScreen() {
  return (
    <SafeAreaView className="bg-background flex-1">
      <View className="flex-1 justify-between max-w-md w-full mx-auto px-6 py-8">
        <View className="items-center pt-8">
          <Image
            source={require("@/assets/images/main-icon.png")}
            style={{ width: 72, height: 72, borderRadius: 18 }}
            contentFit="cover"
          />
          <Text className="text-3xl font-bold tracking-tight text-foreground mt-5">
            Notify
          </Text>

          <Text className="text-sm text-muted-foreground text-center mt-1.5 px-6 leading-relaxed">
            Memos from your institution, delivered the moment they are sent.
          </Text>
        </View>

        <View className="gap-4">
          {HIGHLIGHTS.map(({ icon: Icon, title, body }) => (
            <View key={title} className="flex-row items-center gap-3.5">
              <View className="h-10 w-10 rounded-xl bg-secondary border border-border/60 items-center justify-center">
                <Icon size={18} className="text-foreground" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground">
                  {title}
                </Text>
                <Text className="text-xs text-muted-foreground leading-relaxed">
                  {body}
                </Text>
              </View>
            </View>
          ))}
        </View>
        <View className="gap-3">
          <Button size="lg" onPress={() => router.push("/(auth)/sign-up")}>
            <Text>Create account</Text>
          </Button>
          <Button
            size="lg"
            variant="outline"
            onPress={() => router.push("/(auth)/sign-in")}
          >
            <Text>Sign in</Text>
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}
