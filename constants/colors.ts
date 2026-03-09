/**
 * Theme color tokens — single source of truth for CSS and useThemeColor.
 * Values mirror apps/vendor/global.css @variant definitions (new scheme).
 */

export type ThemeColorKey = "light" | "dark" | "fancy";

export interface ThemeColorsMap {
  primary: string;
  tertiary: string;
  secondary: string;
  themeDark: string;
  primaryActive: string;
  primarySubtle: string;
  foregroundMuted: string;
  warning: string;
  success: string;
  destructive: string;
  destructivePrimary: string;
  destructiveSecondary: string;
  background: string;
  backgroundPrimary: string;
  backgroundSecondary: string;
  foreground: string;
  foregroundPrimary: string;
  foregroundSecondary: string;
  border: string;
  input: string;
  ring: string;
  card: string;
  accent: string;
  accentForeground: string;
  accentSoft: string;
  overlay: string;
  divider: string;
  popover: string;
  popoverForeground: string;
}

const lightColors: ThemeColorsMap = {
  primary: "#19b888",
  tertiary: "#377dff",
  secondary: "#b028e5",
  themeDark: "#0f1014",
  primaryActive: "#185a3b",
  primarySubtle: "#eafaf4",
  foregroundMuted: "#999999",
  warning: "#ffd537",
  success: "#00cc28",
  destructive: "#ff2e3c",
  destructivePrimary: "#ffeaea",
  destructiveSecondary: "#ff4d3e",
  background: "#ffffff",
  backgroundPrimary: "#ededed",
  backgroundSecondary: "#e0e0e0",
  foreground: "#1a232c",
  foregroundPrimary: "#223147",
  foregroundSecondary: "#262626",
  border: "#e3f6ef",
  input: "#e3f6ef",
  ring: "#277752",
  card: "#ededed",
  accent: "#19b888",
  accentForeground: "#ffffff",
  accentSoft: "#eafaf4",
  overlay: "rgba(45, 43, 41, 0.5)",
  divider: "#e6e6e6",
  popover: "#ffffff",
  popoverForeground: "#1a232c",
};

const darkColors: ThemeColorsMap = {
  primary: "#277752",
  tertiary: "#67aaff",
  secondary: "#c060f2",
  themeDark: "#0f1014",
  primaryActive: "#185a3b",
  primarySubtle: "#eafaf4",
  foregroundMuted: "#999999",
  warning: "#ffe97a",
  success: "#24e36c",
  destructive: "#ff495a",
  destructivePrimary: "#ffeaea",
  destructiveSecondary: "#ff696e",
  background: "#0f1014",
  backgroundPrimary: "#191a23",
  backgroundSecondary: "#2d2e34",
  foreground: "#ffffff",
  foregroundPrimary: "#e3f6ef",
  foregroundSecondary: "#c6ebdd",
  border: "#262626",
  input: "#262626",
  ring: "#3c9966",
  card: "#191a23",
  accent: "#30a279",
  accentForeground: "#ffffff",
  accentSoft: "#283d34",
  overlay: "rgba(0, 0, 0, 0.6)",
  divider: "#333333",
  popover: "#22232b",
  popoverForeground: "#ffffff",
};

const fancyColors: ThemeColorsMap = {
  primary: "#644cb0",
  tertiary: "#a47cff",
  secondary: "#bb59db",
  themeDark: "#0f1014",
  primaryActive: "#644cb0",
  primarySubtle: "#644cb0",
  foregroundMuted: "#a89ab2",
  warning: "#ffe252",
  success: "#47de9c",
  destructive: "#ff417c",
  destructivePrimary: "#ffebf3",
  destructiveSecondary: "#e83360",
  background: "#221c32",
  backgroundPrimary: "#291e44",
  backgroundSecondary: "#382c55",
  foreground: "#ffffff",
  foregroundPrimary: "#e3d5fb",
  foregroundSecondary: "#cec0f7",
  border: "#453773",
  input: "#453773",
  ring: "#a47cff",
  card: "#291e44",
  accent: "#a47cff",
  accentForeground: "#ffffff",
  accentSoft: "#2c1f45",
  overlay: "rgba(0, 0, 0, 0.6)",
  divider: "#453773",
  popover: "#291e44",
  popoverForeground: "#ffffff",
};

const Colors: Record<ThemeColorKey, ThemeColorsMap> = {
  light: lightColors,
  dark: darkColors,
  fancy: fancyColors,
};

/**
 * Returns the theme colors object for the given theme key.
 * Use when appTheme is already resolved (e.g. "system" resolved to "light" or "dark").
 */
export function getThemeColors(theme: ThemeColorKey): ThemeColorsMap {
  return Colors[theme] ?? Colors.dark;
}
