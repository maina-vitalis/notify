import { View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";

interface PagerDotsProps {
  count: number;
  scrollX: SharedValue<number>;
  width: number;
}

function Dot({
  index,
  scrollX,
  width,
}: { index: number } & Omit<PagerDotsProps, "count">) {
  // the active dot stretches into a pill; neighbours shrink back as you swipe
  const style = useAnimatedStyle(() => {
    const range = [(index - 1) * width, index * width, (index + 1) * width];
    return {
      width: interpolate(scrollX.value, range, [6, 18, 6], Extrapolation.CLAMP),
      opacity: interpolate(
        scrollX.value,
        range,
        [0.25, 1, 0.25],
        Extrapolation.CLAMP,
      ),
    };
  });

  return (
    <Animated.View style={[{ height: 6 }, style]}>
      <View className="flex-1 rounded-full bg-foreground" />
    </Animated.View>
  );
}

/** Page indicator that tracks the swipe position. */
export function PagerDots({ count, scrollX, width }: PagerDotsProps) {
  return (
    <View className="flex-row items-center justify-center gap-1.5">
      {Array.from({ length: count }, (_, index) => (
        <Dot key={index} index={index} scrollX={scrollX} width={width} />
      ))}
    </View>
  );
}
