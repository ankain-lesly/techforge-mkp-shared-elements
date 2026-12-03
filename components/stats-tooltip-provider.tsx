import { useAppHealth } from "@/@package/shared/lib/api/app.query";
import { storageUtil } from "@/@package/shared/lib/storage-util";
import { useAuth } from "@/@package/shared/stores/auth-store";
import { Feather } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { TouchableOpacity, View } from "react-native";
import Animated, {
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useResolveClassNames } from "uniwind";
import { useWebSocket } from "../providers/websocket-provider";
import ThemeSwitch from "./common/theme-switch";

// storage key for the expand state
const STATS_EXPAND_STATE_KEY = "app:stats:isExpanded";

export default function StatsTooltipProvider() {
  const { data, refetch, isLoading, isRefetching } = useAppHealth();
  const { isConnected, reconnect } = useWebSocket();
  const { user } = useAuth();

  const [isExpanded, setIsExpanded] = useState<boolean | null>(null);
  // const styleClrLight = useResolveClassNames("text-background")
  const styleClrDark = useResolveClassNames("text-foreground");

  // Animation values
  const expandAnimation = useSharedValue(1);
  const rotateAnimation = useSharedValue(0);

  // Health icon animation value
  const healthRotation = useSharedValue(0);

  // Load expand state from storage on mount
  useEffect(() => {
    (async () => {
      const stored = await storageUtil.get<boolean>(STATS_EXPAND_STATE_KEY);
      // Default if not present: true
      const expanded = typeof stored === "boolean" ? stored : false;
      setIsExpanded(expanded);

      // Set animation to match state instantly (no animation on mount)
      expandAnimation.value = expanded ? 1 : 0;
      rotateAnimation.value = expanded ? 0 : 180;
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animate healthRotation when loading/refetching
  useEffect(() => {
    if (isLoading || isRefetching) {
      // Start rotating indefinitely
      healthRotation.value = withRepeat(
        withTiming(360, { duration: 800 }),
        -1,
        false,
      );
    } else {
      // Back to 0 smoothly
      healthRotation.value = withTiming(0, { duration: 250 });
    }
    // Cancel animation on unmount for safety
    return () => {
      cancelAnimation(healthRotation);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, isRefetching]);

  // Toggle with permanent storage & animation
  const handleToggle = async () => {
    if (isExpanded === null) return; // prevent glitches before hydration

    const nextState = !isExpanded;
    setIsExpanded(nextState);
    await storageUtil.set(STATS_EXPAND_STATE_KEY, nextState);
    expandAnimation.value = withSpring(nextState ? 1 : 0, {
      damping: 15,
      stiffness: 300,
    });
    rotateAnimation.value = withTiming(nextState ? 0 : 180, {
      duration: 300,
    });
  };

  // Animated styles
  const containerStyle = useAnimatedStyle(() => ({
    width: interpolate(expandAnimation.value, [0, 1], [60, 120]),
    opacity: interpolate(expandAnimation.value, [0, 1], [0.8, 1]),
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: expandAnimation.value,
    transform: [
      {
        translateX: interpolate(expandAnimation.value, [0, 1], [-20, 0]),
      },
    ],
  }));

  const handleStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${rotateAnimation.value}deg`,
      },
    ],
  }));

  const healthIconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${healthRotation.value}deg`,
      },
    ],
  }));

  // Don't render until we've loaded the initial setting from storage
  // if (isExpanded === null) {
  //   return null;
  // }

  return (
    <View className="absolute bottom-1/4 left-0 z-50 items-center justify-center">
      {isExpanded && (
        <Animated.View
          className={`border border-l-0 bg-background-secondary border-foreground-muted/30 rounded-ee-2xl rounded-es-2xl py-3 px-0 shadow-xl elevation-8`}
          style={containerStyle}>
          <Animated.View
            className={`flex-col items-center justify-between gap-y-3 px-0 py-0`}
            style={contentStyle}>
            {/* App Health Status */}
            <TouchableOpacity
              className={`w-10 h-10 rounded-full items-center justify-center ${!data ? "bg-destructive" : "bg-success"}`}
              onPress={() => refetch()}
              activeOpacity={0.8}>
              <Animated.View style={healthIconAnimatedStyle}>
                <Feather
                  name={data ? "check-circle" : "refresh-cw"}
                  size={18}
                  style={{
                    ...styleClrDark,
                  }}
                />
              </Animated.View>
            </TouchableOpacity>

            {/* WebSocket Status */}
            <TouchableOpacity
              onPress={() => reconnect()}
              className={`w-10 h-10 rounded-full ${isConnected ? "bg-success" : "bg-destructive"} items-center justify-center`}>
              <Feather
                name={isConnected ? "wifi" : "wifi-off"}
                size={16}
                style={styleClrDark}
              />
            </TouchableOpacity>

            {/* User */}
            {/* App Health Status */}
            <TouchableOpacity
              className={`w-10 h-10 rounded-full items-center justify-center ${user ? "bg-secondary" : "bg-foreground-muted"}`}
              onPress={() => log({ user })}
              activeOpacity={0.8}>
              <Animated.View style={healthIconAnimatedStyle}>
                <Feather
                  name={user ? "user-check" : "user-x"}
                  size={18}
                  style={{
                    ...styleClrDark,
                  }}
                />
              </Animated.View>
            </TouchableOpacity>

            {/* Theme Switch */}
            <View className="min-w-10">
              <ThemeSwitch showLabel={true} short />
            </View>
            {/* Toggle Handle */}
            <TouchableOpacity
              className="w-10 h-10 rounded-full items-center justify-center"
              onPress={handleToggle}
              activeOpacity={0.8}>
              <Animated.View style={handleStyle}>
                <Feather name="x" size={25} style={styleClrDark} />
              </Animated.View>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      )}
      {/* Minimized State - Just the toggle button */}
      {!isExpanded && (
        <TouchableOpacity onPress={handleToggle} activeOpacity={0.8}>
          <Animated.View
            className={`items-center justify-center h-15 px-2.5 py-2.5 border border-l-0 bg-background-primary border-foreground-muted/30 rounded-ee-full rounded-es-full shadow-xl elevation-8`}>
            <Feather name="more-vertical" size={20} style={styleClrDark} />
          </Animated.View>
        </TouchableOpacity>
      )}
    </View>
  );
}
