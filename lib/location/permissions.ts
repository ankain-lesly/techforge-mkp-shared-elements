import type { UseGlobalModalReturn } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { RequestLocationServicesModal } from "@/components/modal/request-location-services-modal";
import * as Location from "expo-location";
import React from "react";
import { Alert, Linking, Platform } from "react-native";
import { log } from "../utils";

export interface RequestLocationPermissionOptions {
  modal?: UseGlobalModalReturn;
  showServicesModal?: boolean;
  onDenied?: () => void;
}

/**
 * Shared utility for requesting location permissions.
 * Extracted from useUserLocation hook for reuse across the app.
 *
 * @param options - Configuration options
 * @param options.modal - Modal instance to show location services modal (required if showServicesModal is true)
 * @param options.showServicesModal - Whether to show modal when services are disabled (default: true)
 * @param options.onDenied - Callback when permission is denied
 * @returns Promise<boolean> - true if permission granted, false otherwise
 */
export async function requestLocationPermission(
  options: RequestLocationPermissionOptions = {},
): Promise<boolean> {
  const { modal, showServicesModal = true, onDenied } = options;

  // Check if location services are enabled
  const isEnabled = await Location.hasServicesEnabledAsync();
  if (!isEnabled) {
    if (showServicesModal && modal) {
      // Show modal to prompt user to enable location services
      return new Promise<boolean>((resolve) => {
        modal.show({
          component: RequestLocationServicesModal,
          position: "bottom",
          animationType: "slide",
          onComplete: async () => {
            // Retry permission check after user enables services
            const isNowEnabled = await Location.hasServicesEnabledAsync();
            if (isNowEnabled) {
              // Services are enabled, now check permissions
              const result = await checkAndRequestPermission(onDenied);
              resolve(result);
            } else {
              onDenied?.();
              resolve(false);
            }
          },
          onClose: () => {
            onDenied?.();
            resolve(false);
          },
          className: "px-0",
          bottomInsets: false,
        });
      });
    } else if (showServicesModal) {
      // Fallback to Alert if no modal provided
      Alert.alert(
        "Location Services Disabled",
        "Please enable location services in your device settings to use this feature.",
        [
          {
            text: "Open Settings",
            onPress: async () => {
              const Linking = await import("expo-linking");
              await Linking.openSettings();
            },
          },
          { text: "Cancel", style: "cancel", onPress: () => onDenied?.() },
        ],
      );
    }
    return false;
  }

  // Check and request permissions
  return checkAndRequestPermission(onDenied);
}

/**
 * Internal helper to check and request foreground permissions
 */
async function checkAndRequestPermission(
  onDenied?: () => void,
): Promise<boolean> {
  // Check and request permissions if necessary
  let { status: permStatus } = await Location.getForegroundPermissionsAsync();

  if (permStatus !== "granted") {
    const { status: requestStatus } =
      await Location.requestForegroundPermissionsAsync();

    if (requestStatus !== "granted") {
      Alert.alert(
        "Permission Denied",
        "Location access is required to detect your address.",
      );
      onDenied?.();
      return false;
    }
  }

  return true;
}

/**
 * Hook version that uses useLeeModal for showing the services modal.
 * Use this in React components.
 */
export function useRequestLocationPermission() {
  const locationServicesModalShown = React.useRef(false);

  const ensureLocationEnabled = async () => {
    // 1. Check if services are already on
    const enabled = await Location.hasServicesEnabledAsync();

    if (!enabled) {
      if (Platform.OS === "android") {
        try {
          // This triggers the "Google Maps style" popup
          await Location.enableNetworkProviderAsync();
        } catch (error: any) {
          // User clicked "No thanks" or dismissed the dialog
          log({ messageX: error?.message, error: error });
          console.log("User denied enabling location services");
        }
      } else {
        // iOS: You must manually ask and link to settings
        Alert.alert(
          "Location Disabled",
          "Please enable location services in your settings to continue.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Settings", onPress: () => Linking.openSettings() },
          ],
        );
      }
    }
  };

  const requestPermission = React.useCallback(
    async (
      options: Omit<
        RequestLocationPermissionOptions,
        "modal" | "showServicesModal"
      > = {},
    ) => {
      const { onDenied } = options;

      // requestForegroundPermissionsAsync;

      // Check if location services are enabled
      const isEnabled = await Location.hasServicesEnabledAsync();

      if (!isEnabled) {
        // Show modal to prompt user to enable location services
        // Only show once per hook instance to avoid multiple modals
        if (!locationServicesModalShown.current) {
          locationServicesModalShown.current = true;
          // return new Promise<boolean>((resolve) => {
          //   modal.show({
          //     component: RequestLocationServicesModal,
          //     presentation: "bottomFullScreen",
          //     onComplete: async () => {
          //       locationServicesModalShown.current = false;
          //       // Retry permission check after user enables services
          //       const isNowEnabled = await Location.hasServicesEnabledAsync();
          //       log({ isNowEnabled });
          //       if (isNowEnabled) {
          //         // Services are enabled, now check permissions
          //         const result = await checkAndRequestPermission(onDenied);
          //         resolve(result);
          //       } else {
          //         locationServicesModalShown.current = false;
          //         onDenied?.();
          //         resolve(false);
          //       }
          //     },
          //     onClose: () => {
          //       // locationServicesModalShown.current = false;
          //       onDenied?.();
          //       resolve(false);
          //     },
          //   });
          // });

          await ensureLocationEnabled();
        } else {
          // Modal already shown, return false
          onDenied?.();
          return false;
        }
      }

      // Check and request permissions
      const result = await checkAndRequestPermission(onDenied);
      locationServicesModalShown.current = false;
      return result;
    },
    [],
  );

  return { requestPermission };
}
