import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { LocationCoords } from "@/@package/shared/types";
import React, { useEffect, useRef, useState } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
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
import {
  DRIVER_PUCK,
  getDriverPuckTheme,
  MARKER_ANCHOR,
} from "./marker-styler";

interface Props {
  coordinate: LocationCoords;
  /** Device/GPS heading in degrees (0 = North). Rotates the chevron. */
  heading?: number | null;
  /** Whether the delivery is active — drives the live pulse halo. */
  active?: boolean;
  identifier?: string;
}

const CHEVRON = "M12 2 L20 21 L12 16.5 L4 21 Z";

interface DriverPuckVisualProps {
  active?: boolean;
  pulseStyle?: StyleProp<ViewStyle>;
}

/** Static driver puck for dev preview (no map marker wrapper). */
export const DriverPuckVisual: React.FC<DriverPuckVisualProps> = ({
  active = true,
  pulseStyle,
}) => {
  const { colors } = useThemeColor();
  const theme = getDriverPuckTheme(colors);

  return (
    <View
      style={{
        width: DRIVER_PUCK.outerSize,
        height: DRIVER_PUCK.outerSize,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          width: DRIVER_PUCK.staticRingSize,
          height: DRIVER_PUCK.staticRingSize,
          borderRadius: DRIVER_PUCK.staticRingSize / 2,
          backgroundColor: theme.ring,
          borderWidth: 2,
          borderColor: theme.border,
        }}
      />

      {active && pulseStyle ? (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: DRIVER_PUCK.outerSize / 2,
              backgroundColor: theme.pulse,
            },
            pulseStyle,
          ]}
        />
      ) : null}

      <View
        style={{
          width: DRIVER_PUCK.innerSize,
          height: DRIVER_PUCK.innerSize,
          borderRadius: DRIVER_PUCK.innerSize / 2,
          backgroundColor: theme.fill,
          borderWidth: DRIVER_PUCK.borderWidth,
          borderColor: theme.border,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Svg
          width={DRIVER_PUCK.chevronSize}
          height={DRIVER_PUCK.chevronSize}
          viewBox="0 0 24 24"
        >
          <Path d={CHEVRON} fill={theme.chevron} />
        </Svg>
      </View>
    </View>
  );
};

/**
 * DriverMarker — animated driver puck with dual-ring Delivo styling.
 */
export const DriverMarker: React.FC<Props> = ({
  coordinate,
  heading,
  active = true,
  identifier = "driver-marker",
}) => {
  const { colors } = useThemeColor();
  const theme = getDriverPuckTheme(colors);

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
      toValue: 0,
      latitude: coordinate.latitude,
      longitude: coordinate.longitude,
      latitudeDelta: 0,
      longitudeDelta: 0,
      duration: DRIVER_PUCK.glideDurationMs,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [coordinate.latitude, coordinate.longitude]);

  const pulse = useSharedValue(0);
  useEffect(() => {
    if (active) {
      pulse.value = withRepeat(
        withTiming(1, {
          duration: DRIVER_PUCK.pulseDurationMs,
          easing: Easing.out(Easing.ease),
        }),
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
    transform: [
      { scale: 0.5 + pulse.value * (DRIVER_PUCK.pulseMaxScale - 0.5) },
    ],
    opacity: 0.35 * (1 - pulse.value),
  }));

  const [tracks, setTracks] = useState(true);
  useEffect(() => {
    if (active) {
      setTracks(true);
      return;
    }
    setTracks(true);
    const timeout = setTimeout(
      () => setTracks(false),
      DRIVER_PUCK.freezeDelayMs,
    );
    return () => clearTimeout(timeout);
  }, [active]);

  return (
    <MarkerAnimated
      coordinate={regionRef.current as unknown as LocationCoords}
      identifier={identifier}
      anchor={MARKER_ANCHOR.driverPuck}
      flat
      rotation={heading ?? 0}
      zIndex={theme.zIndex}
      tracksViewChanges={tracks}
    >
      <DriverPuckVisual active={active} pulseStyle={pulseStyle} />
    </MarkerAnimated>
  );
};

export default DriverMarker;
