import { shadows } from "@/@package/shared/lib/styles.util";
import { LocationCoords } from "@/@package/shared/types";
import React, { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { Marker, type MapMarkerProps, type Point } from "react-native-maps";
import Svg, { Circle, Path } from "react-native-svg";

interface MapMarkerBaseProps {
  coordinate: LocationCoords;
  /** Native anchor — pin tip = {x:0.5,y:1}; centred puck = {x:0.5,y:0.5}. */
  anchor?: Point;
  zIndex?: number;
  identifier?: string;
  title?: string;
  description?: string;
  onPress?: () => void;
  children: React.ReactNode;
  /**
   * Bump this when the marker's rendered content changes (color / glyph / label)
   * to re-enable a single tracking pass so the cached bitmap refreshes.
   */
  contentKey?: string | number;
  /** Delay before freezing to the cached bitmap (ms). */
  freezeDelay?: number;
}

/**
 * MapMarker (base) — the core perf fix for the legacy CustomRouteMarker.
 *
 * Controls `tracksViewChanges`: keeps it `true` on mount / when `contentKey`
 * changes so the native bitmap is captured, then flips to `false` so the marker
 * stops re-rasterising every frame (the cause of Android flicker + FPS drops).
 * Uses the native `anchor` for the pin tip instead of a faked absolute dot.
 */
export const MapMarker: React.FC<MapMarkerBaseProps> = ({
  coordinate,
  anchor = { x: 0.5, y: 1 },
  zIndex,
  identifier,
  title,
  description,
  onPress,
  children,
  contentKey,
  freezeDelay = 350,
}) => {
  const [tracks, setTracks] = useState(true);

  useEffect(() => {
    setTracks(true);
    const timeout = setTimeout(() => setTracks(false), freezeDelay);
    return () => clearTimeout(timeout);
  }, [contentKey, freezeDelay]);

  return (
    <Marker
      coordinate={coordinate}
      anchor={anchor}
      zIndex={zIndex}
      identifier={identifier}
      title={title}
      description={description}
      onPress={onPress}
      tracksViewChanges={tracks}
    >
      {children as MapMarkerProps["children"]}
    </Marker>
  );
};

// ============================================
// MarkerPin — shared SVG teardrop pin used by pickup/dropoff markers.
// Native `anchor={{x:0.5,y:1}}` puts the tip exactly on the coordinate.
// ============================================
const PIN_WIDTH = 40;
const PIN_HEIGHT = 48;
// Teardrop: rounded head + tapered tip at (20, 47).
const PIN_PATH =
  "M20 2 C11.16 2 4 9.16 4 18 C4 29 20 47 20 47 C20 47 36 29 36 18 C36 9.16 28.84 2 20 2 Z";

interface MarkerPinProps {
  color: string;
  glyph?: React.ReactNode;
  label?: string;
}

export const MarkerPin: React.FC<MarkerPinProps> = ({
  color,
  glyph,
  label,
}) => {
  return (
    <View style={{ alignItems: "center" }}>
      {label ? (
        <View
          className="mb-1 rounded-full bg-background px-2.5 py-1"
          style={shadows.md}
        >
          <Text className="text-[11px] font-bold text-foreground">{label}</Text>
        </View>
      ) : null}

      <View style={{ width: PIN_WIDTH, height: PIN_HEIGHT }}>
        <Svg
          width={PIN_WIDTH}
          height={PIN_HEIGHT}
          viewBox={`0 0 ${PIN_WIDTH} ${PIN_HEIGHT}`}
        >
          <Path d={PIN_PATH} fill={color} stroke="#ffffff" strokeWidth={2.5} />
          <Circle cx={20} cy={18} r={9.5} fill="#ffffff" />
        </Svg>

        {/* Glyph centred over the pin head */}
        <View
          style={{
            position: "absolute",
            top: 8,
            left: 0,
            right: 0,
            height: 20,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {glyph}
        </View>
      </View>
    </View>
  );
};
