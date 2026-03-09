import { useEffect } from "react";
import { Uniwind, useUniwind } from "uniwind";
import { type ThemeColorKey, getThemeColors } from "../constants/colors";
import { useAppStore } from "../stores/app-store";

export const useThemeColor = () => {
  const { theme: colorScheme } = useUniwind();

  // App Store
  const appTheme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);

  useEffect(() => {
    if (appTheme === colorScheme) {
      return;
    } else {
      Uniwind.setTheme(appTheme);
    }
  }, [appTheme, colorScheme]);

  const handleToggleScheme = () => {
    const newTheme = appTheme === "light" ? "dark" : "light";
    setTheme(newTheme);
    Uniwind.setTheme(newTheme);

    console.log("✅ [THEME.CHANGE]", { appTheme, newTheme });
  };

  const handleSetScheme = (scheme: "light" | "dark") => {
    setTheme(scheme);
    Uniwind.setTheme(scheme);

    console.log("✅ [THEME.CHANGE]", { appTheme, scheme });
  };

  return {
    theme: appTheme,
    preference: appTheme,
    colors: useGenerateColors(),
    setTheme: handleSetScheme,
    toggleTheme: handleToggleScheme,
  };
};

function resolveThemeKey(
  appTheme: "light" | "dark" | "system",
  colorScheme: string | undefined,
): ThemeColorKey {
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
  const appTheme = useAppStore((state) => state.theme);
  const { theme: colorScheme } = useUniwind();
  const themeKey = resolveThemeKey(appTheme, colorScheme);
  const c = getThemeColors(themeKey);

  return {
    ...c,
  };
};
