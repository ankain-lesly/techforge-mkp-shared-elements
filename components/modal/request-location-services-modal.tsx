import { Feather } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import { AppState, View } from "react-native";
import { LeeModalProps } from "../modal/core/lee-modal-hook";
import Button from "../ui/button";
import { CustomModalWrapper } from "../ui/custom-modal";
import { ThemeText } from "../ui/theme-text";

export const RequestLocationServicesModal = ({
  onComplete,
  onClose,
}: LeeModalProps) => {
  const [loading, setLoading] = useState(false);

  // Check location services when app comes back to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      async (nextAppState) => {
        if (nextAppState === "active") {
          try {
            const isEnabled = await Location.hasServicesEnabledAsync();
            if (isEnabled) {
              setLoading(false);
              onComplete?.();
              return;
            }
          } catch (error) {
            console.error("Error checking location services:", error);
          }
          setLoading(false);
        }
      },
    );

    return () => {
      subscription.remove();
    };
  }, [onComplete]);

  const openSettings = async () => {
    setLoading(true);
    try {
      // Open device settings to enable location services
      await Linking.openSettings();
      // Don't set loading to false here - let the AppState listener handle it
      // The user will come back to the app when they're done
    } catch (e) {
      console.error("Error opening settings:", e);
      setLoading(false);
      onClose?.();
    }
  };

  return (
    <CustomModalWrapper>
      <View className="pb-safe">
        <View className="justify-center w-full items-center mb-4">
          <View className="w-24 h-24 bg-blue-100 rounded-full items-center justify-center">
            <Feather name="map-pin" size={32} color="#3B82F6" />
          </View>
        </View>

        {/* Header */}
        <ThemeText className="text-2xl font-semibold text-center mb-2">
          Enable Location Services
        </ThemeText>

        {/* Description */}
        <ThemeText className="text-foreground-primary text-center text-base mb-6">
          Enable location services in your device settings to find nearby
          restaurants and get accurate delivery tracking
        </ThemeText>

        {/* Buttons */}
        <View className="flex-col gap-2">
          <Button
            onPress={openSettings}
            className="bg-primary"
            textClassName="text-white"
            isLoading={loading}
            text="Open Settings"
          />
          <Button
            onPress={onClose}
            variant="ghost"
            disabled={loading}
            text="Maybe Later"
          />
        </View>
      </View>
    </CustomModalWrapper>
  );
};
