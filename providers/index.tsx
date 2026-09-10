import { ClerkProvider } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import { QueryClientProvider } from "@tanstack/react-query";
import * as SplashScreen from "expo-splash-screen";
import { ReactNode } from "react";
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
import { env } from "@/config/env";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { DefaultTheme, ThemeProvider } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import { PressablesConfig } from "pressto";
import { KeyboardProvider } from "react-native-keyboard-controller";
import Toast from "react-native-toast-message";
import { Uniwind } from "uniwind";
import NetworkStatusBar from "../components/common/network-status-bar";
import { useThemeColor } from "../hooks/useThemeColor";
import { AuthSessionSetup } from "./auth-session-setup";
// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export function RootProviders({ children }: { children: ReactNode }) {
  const { colors, theme } = useThemeColor();

  /**
   * :GLOBAL APP THEME SETUP
   * Use the Uniwind color tokens / resolves for navigation theme.
   */
  const MyTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: colors.background, // View backgrounds
      primary: colors.primary, // Brand color
      card: colors.card, // Card backgrounds
      text: colors.foreground, // Primary text
      border: colors.border, // Card borders
      notification: colors.destructive, // Fallback or use a semantic/error from your tokens
    },
    fonts: {
      ...DefaultTheme.fonts,
    },
  };

  // // Load all Raleway font variants
  // const [loaded, error] = useFonts({});

  // // Hide splash screen when fonts are loaded or if there's an error
  // // This follows Expo's recommended pattern from the official docs
  // useEffect(() => {
  //   if (loaded || error) {
  //     if (error) {
  //       console.error("❌ [FONTS] Error loading fonts:", error);
  //       // Continue with system fonts instead of blocking the app
  //     } else {
  //       console.log("✅ [FONTS] All fonts loaded successfully");
  //     }
  //     SplashScreen.hideAsync();
  //   }
  // }, [loaded, error]);

  // // Don't render until fonts are loaded or error occurs
  // if (!loaded && !error) {
  //   return null;
  // }

  const content = (
    <GestureHandlerRootView>
      {/* Application Safe Provide and App THEME Entry Point */}
      <SafeAreaProvider className="bg-background">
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
                        <StatusBar
                          style={theme === "dark" ? "light" : "dark"}
                        />
                      </LeeModalProvider>
                      {/* Network Status Bar */}
                      <NetworkStatusBar />

                      {/* Registers token-manager onSessionExpired → logout + login redirect */}
                      <AuthSessionSetup />
                    </PressablesConfig>
                  </ThemeProvider>
                </SafeAreaListener>
              </KeyboardProvider>
            </WebSocketProvider>
          </QueryClientProvider>
        </BottomSheetModalProvider>
      </SafeAreaProvider>
      {/* Toast */}
      <Toast config={toastConfig} position="bottom" />
      {/* </NavigationContainer> */}
    </GestureHandlerRootView>
  );

  if (env.CLERK_PUBLISHABLE_KEY) {
    return (
      <ClerkProvider
        publishableKey={env.CLERK_PUBLISHABLE_KEY}
        tokenCache={tokenCache}>
        {content}
      </ClerkProvider>
    );
  }

  return content;
}
