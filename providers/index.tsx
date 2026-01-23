import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { ReactNode, useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";
import {
  SafeAreaListener,
  SafeAreaProvider,
} from "react-native-safe-area-context";

import AppStatsProvider from "@/@package/shared/components/stats-tooltip-provider";
import { queryClient } from "@/@package/shared/config/query-client";
import { toastConfig } from "@/@package/shared/lib/toast-config";
import { LeeModalProvider } from "@/@package/shared/providers/modal-provider";
import { WebSocketProvider } from "@/@package/shared/providers/websocket-provider";
import AppGlobalSocketListeners from "@/components/AppGlobalSocketListeners";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { DefaultTheme, ThemeProvider } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { PressablesConfig } from "pressto";
import { KeyboardProvider } from "react-native-keyboard-controller";
import Toast from "react-native-toast-message";
import { Uniwind } from "uniwind";
import { useThemeColor } from "../hooks/useThemeColor";
// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export function RootProviders({ children }: { children: ReactNode }) {
  const { colors } = useThemeColor();

  /**
   * :GLOBAL APP THEME SETUP
   * Use the Uniwind color tokens / resolves for navigation theme.
   */
  const MyTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: colors.light, // View backgrounds
      primary: colors.theme, // Brand color
      card: colors.lightSoft, // Card backgrounds
      text: colors.dark, // Primary text
      border: colors.muted, // Card borders
      notification: colors.danger, // Fallback or use a semantic/error from your tokens
    },
    fonts: {
      ...DefaultTheme.fonts,
      regular: {
        fontFamily: "Raleway-Regular",
        fontWeight: "400" as const,
      },
      medium: {
        fontFamily: "Raleway-Medium",
        fontWeight: "500" as const,
      },
      bold: {
        fontFamily: "Raleway-Bold",
        fontWeight: "700" as const,
      },
      heavy: {
        fontFamily: "Raleway-Black",
        fontWeight: "900" as const,
      },
    },
  };
  // log("DefaultTheme")
  // log(DefaultTheme)
  // log(MyTheme)

  // Load all Raleway font variants
  const [loaded, error] = useFonts({
    "Raleway-Thin": require("../assets/fonts/Raleway-Thin.ttf"),
    "Raleway-ExtraLight": require("../assets/fonts/Raleway-ExtraLight.ttf"),
    "Raleway-Light": require("../assets/fonts/Raleway-Light.ttf"),
    "Raleway-Regular": require("../assets/fonts/Raleway-Regular.ttf"),
    "Raleway-Medium": require("../assets/fonts/Raleway-Medium.ttf"),
    "Raleway-SemiBold": require("../assets/fonts/Raleway-SemiBold.ttf"),
    "Raleway-Bold": require("../assets/fonts/Raleway-Bold.ttf"),
    "Raleway-ExtraBold": require("../assets/fonts/Raleway-ExtraBold.ttf"),
    "Raleway-Black": require("../assets/fonts/Raleway-Black.ttf"),
  });

  // Hide splash screen when fonts are loaded or if there's an error
  // This follows Expo's recommended pattern from the official docs
  useEffect(() => {
    if (loaded || error) {
      if (error) {
        console.error("❌ [FONTS] Error loading fonts:", error);
        // Continue with system fonts instead of blocking the app
      } else {
        console.log("✅ [FONTS] All fonts loaded successfully");
      }
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  // Don't render until fonts are loaded or error occurs
  if (!loaded && !error) {
    return null;
  }

  return (
    <GestureHandlerRootView>
      {/* Application Safe Provide and App THEME Entry Point */}
      <SafeAreaProvider className="bg-light">
        {/* Bottom Sheet Provider */}
        <BottomSheetModalProvider key={"test-modal-provider"}>
          {/* React Query Provider */}
          <QueryClientProvider client={queryClient}>
            {/* Web Socket Implementation and Provider */}
            <WebSocketProvider>
              {/* Keyboard Provider */}
              <KeyboardProvider>
                <SafeAreaListener
                  onChange={({ insets }) => {
                    Uniwind.updateInsets(insets);
                  }}>
                  {/* GLobal THeme Handling */}
                  <ThemeProvider value={MyTheme}>
                    <PressablesConfig
                      globalHandlers={{
                        onPress: () => {
                          Haptics.selectionAsync();
                        },
                      }}>
                      {/* Modal Provider - Must be high in hierarchy */}
                      <LeeModalProvider>
                        {children}
                        {/* Toast */}
                        <AppGlobalSocketListeners />
                        <AppStatsProvider />
                      </LeeModalProvider>
                      <Toast config={toastConfig} position="bottom" />
                    </PressablesConfig>
                  </ThemeProvider>
                </SafeAreaListener>
              </KeyboardProvider>
            </WebSocketProvider>
          </QueryClientProvider>
        </BottomSheetModalProvider>
      </SafeAreaProvider>
      {/* </NavigationContainer> */}
    </GestureHandlerRootView>
  );
}
