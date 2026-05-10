import { Platform } from "react-native";

/** Elevation level 0–5 for shadow depth */
export type ShadowElevation = 0 | 1 | 2 | 3 | 4 | 5;

/**
 * Returns style object for shadows: boxShadow on iOS (building-native-ui); elevation on Android for compatibility (Android 5+, no New Arch required).
 * Use this instead of shadowElevationStyles for new code.
 * Avoids double shadow on Android by using elevation only on Android.
 */
export function getBoxShadowStyle(
  elevation: ShadowElevation,
): Record<string, unknown> {
  const boxShadows: Record<ShadowElevation, string> = {
    0: "none",
    1: "0 1px 2px rgba(0, 0, 0, 0.05)",
    2: "0 2px 3px rgba(0, 0, 0, 0.1)",
    3: "0 4px 6px rgba(0, 0, 0, 0.15)",
    4: "0 6px 8px rgba(0, 0, 0, 0.2)",
    5: "0 8px 10px rgba(0, 0, 0, 0.25)",
  };
  const androidElevation = elevation === 0 ? 0 : Math.min(elevation + 1, 6);
  return Platform.select({
    ios: { boxShadow: boxShadows[elevation] },
    android: { elevation: androidElevation },
    default: { boxShadow: boxShadows[elevation] },
  }) as Record<string, unknown>;
}

export const shadows = {
  sm: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1.1 },
        shadowOpacity: 0.0812,
        shadowRadius: 2.5,
      },
      android: {
        elevation: 2.2,
      },
      default: {},
    }),
  },
  md: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
      default: {},
    }),
  },
  lg: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.18,
        shadowRadius: 6.5,
      },
      android: {
        elevation: 6,
      },
      default: {},
    }),
  },
  xl: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 10.5,
      },
      android: {
        elevation: 10,
      },
      default: {},
    }),
  },
};

/**
 * Elevation styles for native shadow effects.
 * @deprecated Use getBoxShadowStyle(elevation) instead for building-native-ui alignment (boxShadow).
 */
export const shadowElevationStyles = {
  0: {},
  1: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  2: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  3: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  4: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  5: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
};
