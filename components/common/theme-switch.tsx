import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { Feather } from "@expo/vector-icons";
import { useCallback, useEffect } from "react";
import { TouchableOpacity } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useResolveClassNames } from "uniwind";
import { useLeeModal } from "../modal/core/lee-modal-hook";
import ThemeModal from "../modal/theme-modal";

export default function ThemeSwitch({
  showLabel = true,
  short = false,
}: {
  showLabel?: boolean;
  short?: boolean;
}) {
  const { theme, toggleTheme } = useThemeColor();
  const modal = useLeeModal();

  const toggleThemeOnJS = useCallback(() => {
    toggleTheme();
  }, [toggleTheme]);

  // Animation values
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const iconOpacity = useSharedValue(1);
  const backgroundOpacity = useSharedValue(0);
  const morphProgress = useSharedValue(0);
  const particleScale = useSharedValue(0);
  const textTranslateX = useSharedValue(0);
  const isDark = theme === "dark";

  // Animate background on theme change
  useEffect(() => {
    backgroundOpacity.value = withTiming(1, { duration: 200 }, () => {
      backgroundOpacity.value = withTiming(0, { duration: 200 });
    });

    // Morph animation
    morphProgress.value = withSequence(
      withTiming(1, { duration: 300, easing: Easing.bezier(0.4, 0, 0.2, 1) }),
      withTiming(0, { duration: 300, easing: Easing.bezier(0.4, 0, 0.2, 1) }),
    );
  }, [backgroundOpacity, morphProgress, theme]);

  // Handle press animation
  const handlePress = () => {
    // Scale animation with bounce effect
    scale.value = withSequence(
      withSpring(0.9, { damping: 12, stiffness: 400 }),
      withSpring(1.05, { damping: 8, stiffness: 300 }),
      withSpring(1, { damping: 15, stiffness: 300 }),
    );

    // Rotation animation with smooth easing
    rotation.value = withTiming(rotation.value + 180, {
      duration: 800,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });

    // Particle effect
    particleScale.value = withSequence(
      withTiming(1, { duration: 200 }),
      withTiming(0, { duration: 300 }),
    );

    // Text slide animation
    textTranslateX.value = withSequence(
      withTiming(-20, { duration: 150 }),
      withTiming(0, { duration: 300 }),
    );

    // Icon fade animation with delay
    iconOpacity.value = withTiming(0, { duration: 150 }, () => {
      scheduleOnRN(toggleThemeOnJS);
      iconOpacity.value = withDelay(100, withTiming(1, { duration: 400 }));
    });
  };

  // Animated styles
  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    opacity: iconOpacity.value,
    transform: [
      { rotate: `${rotation.value}deg` },
      { scale: interpolate(iconOpacity.value, [0, 1], [0.7, 1]) },
    ],
  }));

  const backgroundStyle = useAnimatedStyle(() => ({
    opacity: backgroundOpacity.value,
    transform: [
      { scale: interpolate(backgroundOpacity.value, [0, 1], [0.8, 1.1]) },
    ],
  }));

  const morphStyle = useAnimatedStyle(() => ({
    opacity: interpolate(morphProgress.value, [0, 0.5, 1], [0, 0.3, 0]),
    transform: [
      { scale: interpolate(morphProgress.value, [0, 0.5, 1], [0.8, 1.2, 1.5]) },
    ],
  }));

  const particleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(particleScale.value, [0, 0.5, 1], [0, 0.8, 0]),
    transform: [
      { scale: particleScale.value },
      { translateX: interpolate(particleScale.value, [0, 1], [0, 20]) },
      { translateY: interpolate(particleScale.value, [0, 1], [0, -10]) },
    ],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: iconOpacity.value,
    transform: [
      { translateX: textTranslateX.value },
      { scale: interpolate(iconOpacity.value, [0, 1], [0.9, 1]) },
    ],
  }));

  const handleThemeModal = () => {
    modal.show({
      component: ThemeModal,
      className: "max-w-sm mx-auto w-full",
      animationType: "slide",
    });
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      onLongPress={handleThemeModal}>
      <Animated.View
        style={[
          containerStyle,
          {
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: showLabel ? 14 : 5,
            paddingHorizontal: showLabel ? 18 : 5,
            borderRadius: 20,
            // backgroundColor: colors.foreground,
            // borderWidth: 1.5,
            // borderColor: colors.border,
            // shadowColor: isDark ? "#000" : "#000",
            // shadowOffset: { width: 0, height: 4 },
            // shadowOpacity: isDark ? 0.4 : 0.15,
            // shadowRadius: 12,
            // elevation: 6,
            position: "relative",
            overflow: "hidden",
          },
        ]}>
        {/* Animated background effect */}
        <Animated.View
          style={[
            backgroundStyle,
            {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: 20,
              // backgroundColor: isDark
              //   ? "rgba(255, 255, 255, 0.15)"
              //   : "rgba(0, 0, 0, 0.08)",
            },
          ]}
        />

        {/* Morphing effect */}
        <Animated.View
          style={[
            morphStyle,
            {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: 20,
              // backgroundColor: isDark
              //   ? "rgba(255, 215, 0, 0.2)"
              //   : "rgba(100, 149, 237, 0.2)",
            },
          ]}
        />

        {/* Particle effect */}
        <Animated.View
          className={isDark ? "bg-primary" : "bg-primary"}
          style={[
            particleStyle,
            {
              position: "absolute",
              top: "50%",
              left: "50%",
              width: 4,
              height: 4,
              borderRadius: 2,
            },
          ]}
        />

        {/* Icon container with animation */}
        <Animated.View style={iconStyle}>
          <Feather
            name={isDark ? "sun" : "moon"}
            size={22}
            style={useResolveClassNames("text-foreground")}
          />
        </Animated.View>

        {/* Text with animation */}
        {showLabel && (
          <Animated.Text
            className="text-foreground"
            style={[
              textStyle,
              {
                marginLeft: 14,
                fontSize: 14,
                fontWeight: "500",
                letterSpacing: 0.5,
              },
            ]}>
            {isDark ? "Dark" : "Light"} {!short && "Theme"}
          </Animated.Text>
        )}

        {/* Animated indicator dot */}
        {/* {showLabel && (
          <Animated.View
            style={[
              {
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: colors.primary,
                marginLeft: 10,
                opacity: 0.8,
                transform: [
                  { scale: interpolate(iconOpacity.value, [0, 1], [0.5, 1]) },
                ],
              },
            ]}
          />
        )} */}
      </Animated.View>
    </TouchableOpacity>
  );
}
