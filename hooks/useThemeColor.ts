import { useEffect } from "react";
import { Uniwind, useResolveClassNames, useUniwind } from "uniwind";
import { useAppStore } from "../stores/app-store";

export const useThemeColor = () => {
  const { theme: colorScheme } = useUniwind();

  // App Store
  const appTheme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);

  // const appTheme = theme === "system" ? colorScheme || "light" : theme;
  // const appTheme = hasAdaptiveThemes ? 'system' : theme

  useEffect(() => {
    if (appTheme === colorScheme) {
      return;
    } else {
      Uniwind.setTheme(appTheme);
      // console.log("Updated color scheme... ", theme);
    }
  }, [appTheme, colorScheme]);

  const handleToggleScheme = () => {
    const newTheme = appTheme === "light" ? "dark" : "light";
    setTheme(newTheme);
    Uniwind.setTheme(newTheme);

    console.log("✅ [THEME.CHANGE]", { appTheme, newTheme });
  };

  const handleSetScheme = (scheme: "light" | "dark") => {
    // setTheme(scheme === "light" && appTheme === "dark" ? "light" : scheme);
    // Uniwind.setTheme(scheme === "light" && appTheme === "dark" ? "light" : scheme);
    setTheme(scheme);
    Uniwind.setTheme(scheme);

    console.log("✅ [THEME.CHANGE]", { appTheme, scheme });
  };

  return {
    // Returns the current theme (light or dark)
    theme: appTheme,

    // Returns default user theme preference
    preference: appTheme,
    // Returns an object of colors specifically for the current theme
    // colors: themeColors[appTheme === "dark" ? "dark" : "light"],
    colors: useGenerateColors(),
    // Sets the theme to the specified color scheme
    setTheme: handleSetScheme,
    // Toggles the theme between light and dark
    toggleTheme: handleToggleScheme,
    // Helper function to create colors with opacity
    // withOpacity: (color: string, opacity: number) =>
    //   withOpacity(color, opacity),
  };
};

export const useGenerateColors = () => {
  // 1️⃣ Primary text-based colors (1 hook)
  const textSet = useResolveClassNames(
    "text-theme bg-theme-primary border-theme-secondary fill-warning accent-danger outline-success"
  );

  // 3️⃣ Dark variants (1 hook)
  const themeSet = useResolveClassNames(
    "text-dark bg-dark-soft border-dark-deep fill-light accent-light-soft outline-light-deep"
  );

  // 5️⃣ Muted / secondary (1 hook)
  const mutedSet = useResolveClassNames(
    "text-muted bg-theme-secondary border-muted fill-theme-dark"
  );

  return {
    // Core
    theme: textSet.color!.toString(),
    themePrimary: textSet.backgroundColor!.toString(),
    themeSecondary: textSet.borderColor!.toString(),
    themeDark: mutedSet.fill!.toString(),

    // Semantic
    warning: textSet.fill!.toString(),
    danger: textSet.accentColor!.toString(),
    success: textSet.outlineColor!.toString(),

    // Dark
    dark: themeSet.color!.toString(),
    darkSoft: themeSet.backgroundColor!.toString(),
    darkDeep: themeSet.borderColor!.toString(),

    // Light
    light: themeSet.fill!.toString(),
    lightSoft: themeSet.accentColor!.toString(),
    lightDeep: themeSet.outlineColor!.toString(),

    // Muted
    muted: mutedSet.color!.toString(),
    secondary: mutedSet.backgroundColor!.toString(),
    mutedBorder: mutedSet.borderColor!.toString(),
  };
};
