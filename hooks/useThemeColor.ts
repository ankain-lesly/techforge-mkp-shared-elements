import { useColorScheme } from "react-native";
import { Uniwind, useUniwind } from "uniwind";
import { type ThemeColorKey, getThemeColors } from "../constants/colors";
import { log } from "../lib/utils";
import { Theme } from "../stores/app-store";

export const useThemeColor = () => {
  const { theme: colorScheme } = useUniwind();
  // App Store
  // const appTheme = useAppStore((state) => state.theme);
  // const setTheme = useAppStore((state) => state.setTheme);

  const setTheme = (theme: Theme) => {
    Uniwind.setTheme(theme);
  };

  // useEffect(() => {
  //   if (appTheme === colorScheme) {
  //     return;
  //   } else {
  //     Uniwind.setTheme(appTheme);
  //   }
  // }, [appTheme, colorScheme]);

  // useEffect(() => {
  //   if (colorScheme === "system") {
  //     setTheme(Uniwind.currentTheme);
  //   }
  // }, [colorScheme, setTheme]);

  // log({
  //   // appTheme,
  //   colorScheme,
  //   hasAdaptiveThemes,
  //   uni: Uniwind.currentTheme,
  // });

  // console.log(Color);

  const handleToggleScheme = () => {
    const newTheme = Uniwind.currentTheme === "light" ? "dark" : "light";
    setTheme(newTheme);
    Uniwind.setTheme(newTheme);

    log("✅ [THEME.CHANGE]", {
      // appTheme,
      newTheme,
    });
  };

  // const handleSetScheme = (scheme: "light" | "dark") => {
  //   setTheme(scheme);
  //   Uniwind.setTheme(scheme);

  //   console.log("✅ [THEME.CHANGE]", { appTheme, scheme });
  // };

  return {
    theme: Uniwind.currentTheme,
    preference: colorScheme,
    colors: useGenerateColors(),
    // setTheme: handleSetScheme,
    setTheme: setTheme,
    toggleTheme: handleToggleScheme,
  };
};

function resolveThemeKey(appTheme: Theme, colorScheme?: string): ThemeColorKey {
  if (appTheme !== "system") {
    return appTheme;
  }
  const resolved = colorScheme ?? "light";
  return resolved === "fancy"
    ? "fancy"
    : resolved === "dark"
      ? "dark"
      : "light";
}

export const useGenerateColors = () => {
  // const appTheme = useAppStore((state) => state.theme);
  const nativeScheme = useColorScheme();

  const { theme } = useUniwind();
  const themeKey = resolveThemeKey(theme as Theme, nativeScheme);
  const c = getThemeColors(themeKey);

  return {
    ...c,
  };
};

// const useApplyCustomColors = () => {

//   const applyCustomColors = useCallback((theme: Theme) => {
//     Uniwind.updateCSSVariables(Uniwind.currentTheme, {
//       // --- Theme & Primary ---
//       "--color-primary": Platform.select({
//         android: Color.android.dynamic.primary,
//         ios: Color.ios.systemBlue,
//         default: "hsl(164 80% 38%)",
//       }),

//       // --- Light / Dark Roles (Surface & Background) ---
//       "--color-background": Platform.select({
//         android: Color.android.dynamic.background,
//         ios: Color.ios.systemBackground,
//         default: "hsl(240 12.50% 96.90%)",
//       }),
//       "--color-foreground": Platform.select({
//         android: Color.android.dynamic.onBackground,
//         ios: Color.ios.label,
//         default: "hsl(210 20% 10%)",
//       }),

//       // --- Card & Popover ---
//       "--color-card": Platform.select({
//         android: Color.android.dynamic.surfaceVariant,
//         ios: Color.ios.secondarySystemBackground,
//         default: "hsl(0, 0.00%, 100.00%)",
//       }),
//       "--color-popover": Platform.select({
//         android: Color.android.dynamic.surface,
//         ios: Color.ios.systemGray6,
//         default: "hsl(0 0% 100%)",
//       }),

//       // --- UI Elements ---
//       "--color-border": Platform.select({
//         android: Color.android.dynamic.outline,
//         ios: Color.ios.separator,
//         default: "hsla(210, 20%, 10%, 0.1)", // simplified color-mix fallback
//       }),

//       // --- Semantic (Maintaining your specific HSL values) ---
//       "--color-destructive": Platform.select({
//         android: Color.android.dynamic.error,
//         ios: Color.ios.systemRed,
//         default: "hsl(0 84% 60%)",
//       }),

//       // --- Remaining Static Configs ---
//       "--color-tertiary": "hsl(221 83% 53%)",
//       "--color-secondary": "hsl(271 81% 56%)",
//       "--color-warning": "hsl(48 96% 53%)",
//       "--color-success": "hsl(120 100% 40%)",
//       "--color-theme-dark": "hsl(240 3% 6%)",
//       "--color-primary-active": "hsl(149 63% 15%)",
//       "--color-primary-subtle": "hsl(149 54% 92%)",
//       "--color-foreground-muted": "hsl(0 0% 40%)",
//       "--color-background-primary": "hsl(0 0% 93%)",
//       "--color-background-secondary": "hsl(0 0% 88%)",
//       "--color-accent": "hsl(164 80% 38%)",
//       "--color-accent-foreground": "hsl(0 0% 100%)",
//       "--color-overlay": "hsla(30, 4.70%, 16.90%, 0.50)",
//       "--color-divider": "hsl(0 0% 90%)",
//     });
//   }, []);
// }
