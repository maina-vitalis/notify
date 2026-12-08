import { View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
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
  const style = useAnimatedStyle(() => {
    const range = [(index - 1) * width, index * width, (index + 1) * width];
    return {
      width: interpolate(scrollX.value, range, [8, 24, 8], Extrapolation.CLAMP),
      opacity: interpolate(
        scrollX.value,
        range,
        [0.3, 1, 0.3],
        Extrapolation.CLAMP,
      ),
    };
  });

  return (
    <Animated.View style={[{ height: 8 }, style]}>
      <View className="flex-1 rounded-full bg-foreground" />
    </Animated.View>
  );
}

/** Page indicator that tracks the swipe position. */
export function PagerDots({ count, scrollX, width }: PagerDotsProps) {
  return (
    <View className="flex-row items-center justify-center gap-2">
      {Array.from({ length: count }, (_, index) => (
        <Dot key={index} index={index} scrollX={scrollX} width={width} />
      ))}
    </View>
  );
}
