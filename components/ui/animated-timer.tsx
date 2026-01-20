import { cn } from "@/@package/shared/lib/utils";
import React, { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

interface DeliveryProgressProps {
  deliveryTime: string; // e.g. "2025-09-27T04:30:00Z"
  startTime?: string; // optional start time (defaults to now)
  onFinished?: () => void; // callback when delivery time is reached
  className?: string;
}

const DeliveryProgress: React.FC<DeliveryProgressProps> = ({
  deliveryTime,
  startTime,
  onFinished,
  className,
}) => {
  const progress = useSharedValue(0);

  const start = startTime ? new Date(startTime).getTime() : Date.now();
  const end = new Date(deliveryTime).getTime();

  const totalDuration = end - start;
  const elapsed = Date.now() - start;
  const remaining = end - Date.now();

  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: `${(1 - progress.value) * 100}%`, // vertical growth
    };
  });

  useEffect(() => {
    if (totalDuration <= 0 || remaining <= 0) {
      progress.value = 1;
      if (onFinished) onFinished();
      return;
    }

    // initialize to current elapsed %
    progress.value = elapsed / totalDuration;

    // animate the rest until delivery
    progress.value = withTiming(
      1,
      {
        duration: remaining,
        easing: Easing.linear,
      },
      (finished) => {
        if (finished && onFinished) {
          scheduleOnRN(onFinished);
        }
      }
    );
  }, [
    deliveryTime,
    elapsed,
    onFinished,
    progress,
    remaining,
    startTime,
    totalDuration,
  ]);

  return (
    <Animated.View
      className={cn("absolute bottom-0 w-full h-full bg-success", className)}
      style={[animatedStyle]}
    />
  );
};

export default DeliveryProgress;
