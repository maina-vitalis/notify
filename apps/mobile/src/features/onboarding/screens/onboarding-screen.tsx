import { ONBOARDING_SLIDES, OnboardingSlide } from "../constants";
import { Text } from "@/components/ui/text";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  View,
  useWindowDimensions,
} from "react-native";
import { useRef, useState } from "react";
import { useSharedValue } from "react-native-reanimated";
import { markOnboardingSeen } from "@/lib/onboarding";
import { router } from "expo-router";
import { PagerDots } from "../components/pager-dots";
import { Button } from "@/components/ui/button";

function Slide({ slide, width }: { slide: OnboardingSlide; width: number }) {
  const Icon = slide.icon;
  return (
    <View style={{ width }} className="flex-1 items-center justify-center px-8">
      <View className="h-28 w-28 rounded-[32px] bg-secondary border border-border/60 items-center justify-center mb-10">
        <Icon size={44} className="text-foreground" />
      </View>
      <Text className="text-2xl font-bold tracking-tight text-foreground text-center">
        {slide.title}
      </Text>

      <Text className="text-sm text-muted-foreground text-center mt-3 leading-relaxed">
        {slide.body}
      </Text>
    </View>
  );
}

/** First-launch intro: three slides, then on to the welcome screen. */
export function OnboardingScreen() {
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const scrollX = useSharedValue(0);
  const [index, setIndex] = useState(0);
  const isLast = index === ONBOARDING_SLIDES.length - 1;

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    scrollX.value = x;
    const page = Math.round(x / width);
    if (page !== index) setIndex(page);
  };

  // finishing or skipping both count as "seen"
  const finish = () => {
    markOnboardingSeen();
    router.replace("/(auth)");
  };

  const next = () =>
    isLast ? finish() : listRef.current?.scrollToIndex({ index: index + 1 });

  return (
    <SafeAreaView className="bg-background flex-1">
      <View className="flex-row justify-end px-6 pt-2 h-10">
        {!isLast ? (
          <Pressable
            onPress={finish}
            hitSlop={12}
            className="active:opacity-60"
            role="button"
            accessibilityLabel="Skip introduction"
          >
            <Text className="text-sm font-semibold text-muted-foreground">
              Skip
            </Text>
          </Pressable>
        ) : null}
      </View>

      <FlatList
        ref={listRef}
        data={ONBOARDING_SLIDES}
        keyExtractor={(slide) => slide.key}
        renderItem={({ item }) => <Slide slide={item} width={width} />}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        getItemLayout={(_, i) => ({
          length: width,
          offset: width * i,
          index: i,
        })}
      />

      <View className="px-6 pb-6 gap-6 max-w-md w-full mx-auto">
        <PagerDots
          count={ONBOARDING_SLIDES.length}
          scrollX={scrollX}
          width={width}
        />
        <Button size="lg" onPress={next}>
          <Text>{isLast ? "Get started" : "Next"}</Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}
