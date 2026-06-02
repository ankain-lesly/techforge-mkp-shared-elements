import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { LocationCoords } from "@/@package/shared/types";
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { AnimatedRegion, MarkerAnimated } from "react-native-maps";
import Svg, { Path } from "react-native-svg";

interface Props {
  coordinate: LocationCoords;
  /** Device/GPS heading in degrees (0 = North). Rotates the chevron. */
  heading?: number | null;
  /** Whether the delivery is active — drives the live pulse halo. */
  active?: boolean;
  identifier?: string;
}

const PUCK_SIZE = 46;
const CHEVRON = "M12 2 L20 21 L12 16.5 L4 21 Z"; // points up (north)

/**
 * DriverMarker — animated driver puck.
 *
 * - `AnimatedRegion.timing` glides between WS/GPS updates (no teleporting).
 * - `flat` + `rotation={heading}` orients the chevron with travel direction.
 * - Reanimated pulse halo signals a live position.
 *
 * Perf note: react-native-maps only refreshes a marker's rasterised bitmap
 * while `tracksViewChanges` is true. The Reanimated pulse therefore requires
 * tracking to stay on while `active`; we freeze it (false) once inactive so the
 * puck stops re-rasterising. This is bounded — only one driver marker exists.
 */
export const DriverMarker: React.FC<Props> = ({
  coordinate,
  heading,
  active = true,
  identifier = "driver-marker",
}) => {
  const { colors } = useThemeColor();

  const regionRef = useRef(
    new AnimatedRegion({
      latitude: coordinate.latitude,
      longitude: coordinate.longitude,
      latitudeDelta: 0,
      longitudeDelta: 0,
    }),
  );

  useEffect(() => {
    const animation = regionRef.current.timing({
      // `toValue` is required by the typing but is overridden per-axis internally
      // (AnimatedRegion.timing maps toValue = config[latitude|longitude|...]).
      toValue: 0,
      latitude: coordinate.latitude,
      longitude: coordinate.longitude,
      latitudeDelta: 0,
      longitudeDelta: 0,
      duration: 1000,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [coordinate.latitude, coordinate.longitude]);

  // Live pulse (UI-thread Reanimated)
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (active) {
      pulse.value = withRepeat(
        withTiming(1, { duration: 1800, easing: Easing.out(Easing.ease) }),
        -1,
        false,
      );
    } else {
      cancelAnimation(pulse);
      pulse.value = 0;
    }
    return () => cancelAnimation(pulse);
  }, [active, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.5 + pulse.value * 1.6 }],
    opacity: 0.35 * (1 - pulse.value),
  }));

  // Keep tracking on while pulsing; freeze to bitmap when inactive.
  const [tracks, setTracks] = useState(true);
  useEffect(() => {
    if (active) {
      setTracks(true);
      return;
    }
    setTracks(true);
    const timeout = setTimeout(() => setTracks(false), 400);
    return () => clearTimeout(timeout);
  }, [active]);

  return (
    <MarkerAnimated
      // AnimatedRegion is a valid coordinate for MarkerAnimated at runtime.
      coordinate={regionRef.current as unknown as LocationCoords}
      identifier={identifier}
      anchor={{ x: 0.5, y: 0.5 }}
      flat
      rotation={heading ?? 0}
      zIndex={4}
      tracksViewChanges={tracks}
    >
      <View
        style={{
          width: PUCK_SIZE,
          height: PUCK_SIZE,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {active ? (
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              {
                borderRadius: PUCK_SIZE / 2,
                backgroundColor: colors.primary,
              },
              pulseStyle,
            ]}
          />
        ) : null}

        <View
          style={{
            width: 30,
            height: 30,
            borderRadius: 15,
            backgroundColor: colors.primary,
            borderWidth: 3,
            borderColor: "#ffffff",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Svg width={16} height={16} viewBox="0 0 24 24">
            <Path d={CHEVRON} fill="#ffffff" />
          </Svg>
        </View>
      </View>
    </MarkerAnimated>
  );
};

export default DriverMarker;
