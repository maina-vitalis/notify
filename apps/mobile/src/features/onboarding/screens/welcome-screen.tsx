import { Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ArrowRight } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";

const HIGHLIGHTS = [
  {
    title: "Urgent alerts",
    body: "Critical memos reach you as push notifications.",
  },
  {
    title: "Read receipts",
    body: "Senders see exactly who has read their memo.",
  },
  {
    title: "Save what matters",
    body: "Bookmark memos and find them again in seconds.",
  },
];

/** Signed-out landing: what Notify is, then sign in or create an account. */
export function WelcomeScreen() {
  return (
    <SafeAreaView className="bg-background flex-1">
      <View className="flex-1 justify-between max-w-md w-full mx-auto px-6 pt-12 pb-4">
        <View>
          <Text className="text-xs font-semibold tracking-[3px] text-muted-foreground">
            NOTIFY
          </Text>
          <Text className="text-[40px] leading-[46px] font-bold tracking-tight text-foreground mt-4">
            Every memo.{"\n"}Right on time.
          </Text>
          <Text className="text-base text-muted-foreground leading-relaxed mt-4">
            Announcements from your institution, delivered to exactly the
            people they are meant for.
          </Text>
        </View>

        <View>
          {HIGHLIGHTS.map(({ title, body }, index) => (
            <View
              key={title}
              className="flex-row gap-4 py-4 border-t border-border/60"
            >
              <Text className="text-xs font-semibold text-muted-foreground pt-0.5 w-6">
                {String(index + 1).padStart(2, "0")}
              </Text>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground">
                  {title}
                </Text>
                <Text className="text-sm text-muted-foreground leading-relaxed mt-0.5">
                  {body}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View className="gap-2">
          <Button
            onPress={() => router.push("/(auth)/sign-up")}
            className="h-12 rounded-full flex-row gap-2"
          >
            <Text className="font-semibold">Create account</Text>
            <ArrowRight size={16} className="text-primary-foreground" />
          </Button>
          <Pressable
            onPress={() => router.push("/(auth)/sign-in")}
            className="py-3 items-center active:opacity-60"
            role="button"
            accessibilityLabel="Sign in"
          >
            <Text className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Text className="text-sm font-semibold text-foreground">
                Sign in
              </Text>
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
