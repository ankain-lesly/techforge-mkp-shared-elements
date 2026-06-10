import type { ThemeColorsMap } from "@/@package/shared/constants/colors";
import type { Point } from "react-native-maps";

export type MarkerRole = "pickup" | "dropoff" | "driver";
export type CardMarkerRole = "pickup" | "dropoff";
export type MarkerIconName = "storefront" | "home";

export const MARKER_ANCHOR = {
  cardPin: { x: 0.5, y: 1 } satisfies Point,
  driverPuck: { x: 0.5, y: 0.5 } satisfies Point,
} as const;

export const MARKER_Z_INDEX = {
  pickup: 3,
  dropoff: 3,
  driver: 4,
} as const;

/** Floating card pin geometry */
export const CARD_PIN = {
  size: 44,
  borderRadius: 14,
  borderWidth: 2.5,
  iconSize: 22,
  stemWidth: 2,
  stemHeight: 10,
  dotSize: 8,
  dotRingWidth: 2,
  shadowWidth: 20,
  shadowHeight: 6,
  gapAfterCard: 2,
  gapAfterStem: 0,
  gapAfterDot: 0,
} as const;

/** Driver navigation puck geometry */
export const DRIVER_PUCK = {
  outerSize: 48,
  staticRingSize: 40,
  innerSize: 30,
  borderWidth: 3,
  chevronSize: 16,
  pulseMaxScale: 1.6,
  pulseDurationMs: 1800,
  glideDurationMs: 1000,
  freezeDelayMs: 400,
} as const;

export const MARKER_COLORS = {
  iconOnFill: "#ffffff",
  cardBorder: "#ffffff",
  groundShadow: "rgba(0,0,0,0.12)",
  highlightOpacity: 0.22,
} as const;

export type MarkerRoleTheme = {
  fill: string;
  highlight: string;
  iconName: MarkerIconName;
  title: string;
  description: string;
  zIndex: number;
};

export function getMarkerRoleTheme(
  role: CardMarkerRole,
  colors: ThemeColorsMap,
): MarkerRoleTheme {
  if (role === "pickup") {
    return {
      fill: colors.primary,
      highlight: colors.primaryActive,
      iconName: "storefront",
      title: "Pickup",
      description: "Restaurant / store pickup location",
      zIndex: MARKER_Z_INDEX.pickup,
    };
  }

  return {
    fill: colors.secondary,
    highlight: colors.primaryActive,
    iconName: "home",
    title: "Drop-off",
    description: "Customer delivery location",
    zIndex: MARKER_Z_INDEX.dropoff,
  };
}

export function getDriverPuckTheme(colors: ThemeColorsMap) {
  return {
    fill: colors.primary,
    ring: colors.primarySubtle,
    pulse: colors.primary,
    chevron: MARKER_COLORS.iconOnFill,
    border: MARKER_COLORS.cardBorder,
    zIndex: MARKER_Z_INDEX.driver,
  };
}
