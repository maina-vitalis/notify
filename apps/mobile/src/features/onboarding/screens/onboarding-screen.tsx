import { useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useSharedValue } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { markOnboardingSeen } from "@/lib/onboarding";
import { PagerDots } from "../components/pager-dots";
import { ONBOARDING_SLIDES, type OnboardingSlide } from "../constants";

function Slide({
  slide,
  width,
  artSize,
}: {
  slide: OnboardingSlide;
  width: number;
  artSize: number;
}) {
  return (
    <View style={{ width }} className="flex-1 px-8">
      <View className="flex-1 items-center justify-center">
        <Image
          source={slide.image}
          style={{ width: artSize, height: artSize }}
          contentFit="contain"
        />
      </View>
      <View className="items-center pb-8">
        <Text className="text-2xl leading-8 font-bold tracking-tight text-foreground text-center">
          {slide.title}
        </Text>
        <Text className="text-sm text-muted-foreground text-center mt-3 leading-relaxed max-w-xs">
          {slide.body}
        </Text>
      </View>
    </View>
  );
}

/** First-launch intro: three slides, then on to the welcome screen. */
export function OnboardingScreen() {
  const { width } = useWindowDimensions();
  // square art box that never overflows narrow phones or stretches on tablets
  const artSize = Math.min(width - 64, 320);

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
    <SafeAreaView className="flex-1 bg-background">
      {/* fixed height so the slides don't jump when Skip disappears */}
      <View className="flex-row justify-end items-center px-6 h-11">
        {!isLast ? (
          <Pressable
            onPress={finish}
            hitSlop={12}
            className="active:opacity-60"
            role="button"
            accessibilityLabel="Skip introduction"
          >
            <Text className="text-sm font-semibold text-foreground">Skip</Text>
          </Pressable>
        ) : null}
      </View>

      <FlatList
        ref={listRef}
        data={ONBOARDING_SLIDES}
        keyExtractor={(slide) => slide.key}
        renderItem={({ item }) => (
          <Slide slide={item} width={width} artSize={artSize} />
        )}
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

      <View className="px-6 pb-4 gap-8 max-w-md w-full mx-auto">
        <PagerDots
          count={ONBOARDING_SLIDES.length}
          scrollX={scrollX}
          width={width}
        />
        <Button onPress={next} className="h-12 rounded-full">
          <Text className="font-semibold">
            {isLast ? "Get Started" : "Next"}
          </Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}
