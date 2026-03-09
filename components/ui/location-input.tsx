import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { useRequestLocationPermission } from "@/@package/shared/lib/location/permissions";
import {
  reverseGeocodeToComponents,
  type AddressComponents,
} from "@/@package/shared/lib/location/reverse-geocode";
import { cn } from "@/@package/shared/lib/utils";
import * as Location from "expo-location";
import React, { useState } from "react";
import { ActivityIndicator, Alert, Text, View } from "react-native";
import Button from "./button";

export interface LocationProps {
  lat: number;
  lng: number;
  address: string;
  accuracy: number;
  addressComponents?: AddressComponents;
}

export interface LocationInputProps {
  value?: LocationProps | null;
  onChange?: (location: LocationProps | null) => void;
  // onAddressComponentsChange?: (components: AddressComponents) => void;
  disabled?: boolean;
  className?: string;
  error?: string;
}

export function LocationInput({
  value,
  onChange,
  // onAddressComponentsChange,
  disabled = false,
  className,
  error,
}: LocationInputProps) {
  const { colors } = useThemeColor();
  const { requestPermission } = useRequestLocationPermission();
  const [isLoading, setIsLoading] = useState(false);
  const [isLocationError, setIsLocationError] = useState(false);
  // const [confirmLocation, setConfirmLocation] = useState(false);

  const getCurrentLocation = async () => {
    setIsLoading(true);
    setIsLocationError(false);

    const hasPermission = await requestPermission({
      onDenied: () => {
        setIsLocationError(true);
        setIsLoading(false);
      },
    });

    if (!hasPermission) {
      setIsLocationError(true);
      setIsLoading(false);
      return;
    }

    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude, accuracy } = location.coords;
      await handleAddress(latitude, longitude, accuracy || 0);
    } catch (error: any) {
      Alert.alert("Error", "Failed to get your location. Please try again.");
      setIsLocationError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddress = async (
    latitude: number,
    longitude: number,
    accuracy: number
  ) => {
    try {
      const addressComponents = await reverseGeocodeToComponents(
        latitude,
        longitude
      );

      const addressParts = [
        addressComponents?.city,
        addressComponents?.street,
        addressComponents?.town,
        addressComponents?.state,
        addressComponents?.country,
      ].filter(Boolean);

      const address =
        addressParts.length > 0
          ? addressParts.join(", ")
          : `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

      const locationData: LocationProps = {
        lat: latitude,
        lng: longitude,
        address,
        accuracy,
        addressComponents,
      };

      onChange?.(locationData);
      // setConfirmLocation(false);
    } catch (error) {
      console.error("Error handling address:", error);
      setIsLocationError(true);
    }
  };

  // Initial state - no location detected
  if (!value && !isLoading && !isLocationError) {
    return (
      <View className={cn("", className)}>
        <View className="bg-background-primary rounded-2xl border border-foreground/10 p-4">
          <Text className="text-foreground font-bold fx__nt-raleway-bold mb-2 text-lg">
            Enable Location Access
          </Text>
          <Text className="text-foreground-primary mb-4">
            We need your location to provide accurate delivery addresses.
          </Text>
          <Button
            text="Detect My Location"
            onPress={getCurrentLocation}
            disabled={disabled || isLoading}
            className="bg-foreground"
            textClassName="text-background"
          />
        </View>
        {error && <Text className="text-sm text-destructive mt-1">{error}</Text>}
      </View>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <View className={cn("", className)}>
        <View className="bg-background-primary rounded-2xl border border-foreground/10 p-4 items-center justify-center min-h-[120px]">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-foreground-primary mt-3">Detecting Location...</Text>
        </View>
      </View>
    );
  }

  // Error state
  if (isLocationError) {
    return (
      <View className={cn("", className)}>
        <View className="bg-background-primary rounded-2xl border border-red-500/30 p-4">
          <Text className="text-foreground font-bold fx__nt-raleway-bold mb-2">
            Location Detection Failed
          </Text>
          <Text className="text-foreground-primary text-sm mb-4">
            We couldn&apos;t detect your location. Please ensure location
            services are enabled and try again.
          </Text>

          <View className="gap-2">
            <Button
              text="Try Again"
              onPress={getCurrentLocation}
              disabled={disabled}
              className="bg-foreground"
              textClassName="text-background"
            />
          </View>
        </View>
        {error && <Text className="text-sm text-destructive mt-1">{error}</Text>}
      </View>
    );
  }

  // Detected but not confirmed
  if (value) {
    return (
      <View className={cn("", className)}>
        <View className="bg-background-primary rounded-2xl border border-foreground/10 p-4">
          <View className="flex-row gap-2 items-center justify-between mb-3">
            <Text className="text-foreground text-xl font-semibold fx__nt-raleway-semibold">
              {value.address ? "Address Details" : "Detected Location"}
            </Text>
            <Button
              text="Try Again"
              onPress={getCurrentLocation}
              variant="primary"
              size="sm"
              disabled={disabled}
            />
          </View>

          {/* Map placeholder */}
          {/* <View className="bg-background rounded-xl border border-foreground/10 h-40 items-center justify-center mb-3">
            <Feather name="map" size={32} color={colors.foregroundPrimary} />
            <Text className="text-foreground-primary text-sm mt-2">Map preview</Text>
            <Text className="text-foreground-primary text-xs mt-1">
              {value.lat.toFixed(6)}, {value.lng.toFixed(6)}
            </Text>
          </View> */}

          {value.address && (
            <View className="flex-row gap-2 mb">
              <Text className="text-foreground-primary text-xl mb-3">
                {value.address}
              </Text>
            </View>
          )}

          {/* <Text className="text-foreground font-semibold fx__nt-raleway-semibold mb-1">Address</Text>
          <Text className="text-foreground-primary text-sm mb-3">{value.address}</Text> */}
          {/* <Text className="text-foreground-primary text-xs mt-1">
            {value.lat.toFixed(6)}, {value.lng.toFixed(6)}
          </Text> */}
          {value.accuracy > 0 && (
            <Text className="text-foreground-primary text-xs mb-3">
              Accuracy: ±{Math.round(value.accuracy)}m
            </Text>
          )}
        </View>
        {error && <Text className="text-sm text-destructive mt-1">{error}</Text>}
      </View>
    );
  }

  return null;
}
