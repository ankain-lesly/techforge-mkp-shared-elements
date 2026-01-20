import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { ReactNode, useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";
import { SafeAreaListener, SafeAreaProvider } from "react-native-safe-area-context";

import AppStatsProvider from "@/@package/shared/components/stats-tooltip-provider";
import { queryClient } from "@/@package/shared/config/query-client";
import { toastConfig } from "@/@package/shared/lib/toast-config";
import { LeeModalProvider } from "@/@package/shared/providers/modal-provider";
import { WebSocketProvider } from "@/@package/shared/providers/websocket-provider";
import AppGlobalSocketListeners from "@/components/AppGlobalSocketListeners";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { DefaultTheme, ThemeProvider } from "@react-navigation/native";
import * as Haptics from 'expo-haptics';
import { PressablesConfig } from 'pressto';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import Toast from "react-native-toast-message";
import { Uniwind } from "uniwind";
import { useThemeColor } from "../hooks/useThemeColor";
// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export function RootProviders({ children }: { children: ReactNode }) {
  const { colors } = useThemeColor()

  /**
   * :GLOBAL APP THEME SETUP
   * Use the Uniwind color tokens / resolves for navigation theme.
   */
  const MyTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: colors.light, // View backgrounds
      primary: colors.theme,   // Brand color
      card: colors.lightSoft, // Card backgrounds
      text: colors.dark,   // Primary text
      border: colors.muted, // Card borders
      notification: colors.danger // Fallback or use a semantic/error from your tokens
    },
    // Configure Fonts
  };
  // log("DefaultTheme")
  // log(DefaultTheme)
  // log(MyTheme)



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

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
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
                    Uniwind.updateInsets(insets)
                  }}
                >
                  {/* GLobal THeme Handling */}
                  <ThemeProvider value={MyTheme}>
                    <PressablesConfig
                      globalHandlers={{
                        onPress: () => {
                          Haptics.selectionAsync();
                        },
                      }}
                    >
                      {/* Modal Provider - Must be high in hierarchy */}
                      <LeeModalProvider>
                        {children}
                        {/* Toast */}
                        <Toast config={toastConfig} position="bottom" />
                        <AppGlobalSocketListeners />
                        <AppStatsProvider />
                      </LeeModalProvider>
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
