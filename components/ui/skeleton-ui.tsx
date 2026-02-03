import { cn } from "@/@package/shared/lib/utils";
import React from "react";
import { DimensionValue, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

interface SkeletonUIProps {
  style?: ViewStyle;
  className?: string;
  children?: React.ReactNode;
  height?: DimensionValue;
  width?: DimensionValue;
  widthPercentage?: number; // 0 - 1
}

export function SkeletonUI({
  style = {},
  className,
  children,
  height = 14,
  width,
  widthPercentage,
}: SkeletonUIProps) {
  const computedWidth: DimensionValue = widthPercentage
    ? `${widthPercentage * 100}%`
    : width || "auto";

  const shimmerOpacity = useSharedValue(0.3);

  React.useEffect(() => {
    shimmerOpacity.value = withRepeat(
      withTiming(1, { duration: 2000 }),
      -1,
      true
    );
  }, [shimmerOpacity]);

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: shimmerOpacity.value,
  }));
  return (
    <Animated.View
      style={[{ height, width: computedWidth, ...style }, shimmerStyle]}
      className={cn(
        "bg-dark-deep/20 dark:bg-dark-deep/10 animate-pulse rounded-full",
        className
      )}>
      {children}
    </Animated.View>
  );
}
