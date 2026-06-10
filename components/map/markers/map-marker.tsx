import { shadows } from "@/@package/shared/lib/styles.util";
import { LocationCoords } from "@/@package/shared/types";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useEffect, useMemo, useState } from "react";
import { Text, View } from "react-native";
import { Marker, type MapMarkerProps, type Point } from "react-native-maps";
import { CARD_PIN, MARKER_COLORS, type MarkerIconName } from "./marker-styler";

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
  /** Keep rasterising (e.g. while a remote logo is still loading). */
  // holdTracking?: boolean;
}

/**
 * MapMarker (base) — controls `tracksViewChanges` for Android perf.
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
  // holdTracking = false,
}) => {
  const [tracks, setTracks] = useState(true);

  useEffect(() => {
    setTracks(true);
    // if (holdTracking) {
    //   return;
    // }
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
      tracksViewChanges={tracks}>
      {children as MapMarkerProps["children"]}
    </Marker>
  );
};

interface MarkerPinGlyphProps {
  fill: string;
  iconName: MarkerIconName;
  logoUrl?: string | null;
  onLogoLoad?: () => void;
  onLogoError?: () => void;
}

/** Card face — vendor logo when provided, otherwise role icon. */
const MarkerPinGlyph: React.FC<MarkerPinGlyphProps> = ({
  fill,
  iconName,
  logoUrl,
  onLogoLoad,
  onLogoError,
}) => {
  // const [logoFailed, setLogoFailed] = useState(false);
  // const trimmedLogo = logoUrl?.trim() ?? "";
  // const showLogo = trimmedLogo.length > 0 && !logoFailed;
  const logoSize = CARD_PIN.size - CARD_PIN.borderWidth * 2;

  // useEffect(() => {
  //   setLogoFailed(false);
  // }, [trimmedLogo]);

  if (logoUrl) {
    return (
      <Image
        source={{ uri: logoUrl }}
        style={{
          width: logoSize,
          height: logoSize,
          borderRadius: CARD_PIN.borderRadius,
        }}
        contentFit="cover"
        onLoad={onLogoLoad}
        onError={() => {
          // setLogoFailed(true);
          onLogoError?.();
        }}
      />
    );
  }

  return (
    <Ionicons
      name={iconName}
      size={CARD_PIN.iconSize}
      color={MARKER_COLORS.iconOnFill}
    />
  );
};

interface FloatingCardPinProps {
  fill: string;
  highlight?: string;
  iconName: MarkerIconName;
  label?: string;
  /** Vendor/store logo shown inside the card when available. */
  logoUrl?: string | null;
  onLogoLoad?: () => void;
  onLogoError?: () => void;
}

/**
 * FloatingCardPin — Delivo premium map pin (card + stem + anchor dot).
 * Native `anchor={{x:0.5,y:1}}` places the bottom anchor dot on the coordinate.
 */
export const FloatingCardPin: React.FC<FloatingCardPinProps> = ({
  fill,
  highlight,
  iconName,
  label,
  logoUrl,
  onLogoLoad,
  onLogoError,
}) => {
  const dotOuter = CARD_PIN.dotSize + CARD_PIN.dotRingWidth * 2;
  const cardBackground = useMemo(() => {
    const hasLogo = Boolean(logoUrl?.trim());
    return hasLogo ? MARKER_COLORS.cardBorder : fill;
  }, [fill, logoUrl]);

  return (
    <View style={{ alignItems: "center" }}>
      {label ? (
        <View className="mb-1.5 rounded-xl border border-border bg-background px-2.5 py-1">
          <Text className="text-[11px] font-bold text-foreground">{label}</Text>
        </View>
      ) : null}

      <View
        style={[
          {
            width: CARD_PIN.size,
            height: CARD_PIN.size,
            borderRadius: CARD_PIN.borderRadius,
            backgroundColor: cardBackground,
            borderWidth: CARD_PIN.borderWidth,
            borderColor: MARKER_COLORS.cardBorder,
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          },
          shadows.lg,
        ]}>
        {highlight && !logoUrl?.trim() ? (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: CARD_PIN.size * 0.38,
              backgroundColor: highlight,
              opacity: MARKER_COLORS.highlightOpacity,
            }}
          />
        ) : null}
        <MarkerPinGlyph
          fill={fill}
          iconName={iconName}
          logoUrl={logoUrl}
          onLogoLoad={onLogoLoad}
          onLogoError={onLogoError}
        />
      </View>

      <View
        style={{
          marginTop: CARD_PIN.gapAfterCard,
          width: CARD_PIN.stemWidth,
          height: CARD_PIN.stemHeight,
          borderRadius: CARD_PIN.stemWidth / 2,
          backgroundColor: fill,
        }}
      />

      <View
        style={{
          marginTop: CARD_PIN.gapAfterStem,
          width: dotOuter,
          height: dotOuter,
          borderRadius: dotOuter / 2,
          borderWidth: CARD_PIN.dotRingWidth,
          borderColor: MARKER_COLORS.cardBorder,
          backgroundColor: fill,
          alignItems: "center",
          justifyContent: "center",
        }}
      />

      <View
        style={{
          marginTop: CARD_PIN.gapAfterDot,
          width: CARD_PIN.shadowWidth,
          height: CARD_PIN.shadowHeight,
          borderRadius: CARD_PIN.shadowHeight / 2,
          backgroundColor: MARKER_COLORS.groundShadow,
        }}
      />
    </View>
  );
};
