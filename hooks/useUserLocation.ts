import { LocationCoords } from "@/@package/shared/types";
import * as Location from "expo-location";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert } from "react-native";

type HookOptions = Location.LocationOptions & {
  watch?: boolean;
  autoRefreshOnError?: boolean;
  autoRefreshOnMount?: boolean;
  autoRefreshOnFocus?: boolean;
  retryAttempts?: number;
  retryDelay?: number;
};

type HookResult = {
  location?: LocationCoords;
  error: string | null;
  status: "idle" | "loading" | "success" | "error";
  refreshLocation: () => Promise<void>;
};

export const useLocation = (options: HookOptions = {}): HookResult => {
  const [location, setLocation] = useState<LocationCoords>();
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const watchSubscription = useRef<Location.LocationSubscription | null>(null);
  const isInitialized = useRef(false);

  const {
    watch = false,
    autoRefreshOnError = true,
    autoRefreshOnMount = true,
    autoRefreshOnFocus = true,
    retryAttempts = 3,
    retryDelay = 2000,
    ...locationOptions
  } = options;

  const defaultOptions = useMemo(
    () => ({
      accuracy: Location.Accuracy.Balanced,
      timeout: 15000,
      distanceInterval: 10,
      enableHighAccuracy: true,
      ...locationOptions,
    }),
    [locationOptions]
  );

  // Stable fetchLocation function that doesn't change on every render
  const fetchLocation = useCallback(
    async (attempt: number = 0) => {
      try {
        logMain("🔄 Fetching location, attempt:", attempt + 1);
        setStatus("loading");
        setError(null);

        // Check if location services are enabled
        const isEnabled = await Location.hasServicesEnabledAsync();
        logMain("📍 Location services enabled:", isEnabled);

        if (!isEnabled) {
          Alert.alert("Location service disabled");
          throw new Error(
            "Location services are disabled. Please enable location services in your device settings."
          );
        }

        // Check and request permissions if necessary
        let { status: permStatus } =
          await Location.getForegroundPermissionsAsync();
        logMain("🔐 Current permission status:", permStatus);

        if (permStatus !== "granted") {
          logMain("🔐 Requesting foreground permission...");
          const { status: requestStatus } =
            await Location.requestForegroundPermissionsAsync();
          logMain("🔐 Permission request result:", requestStatus);

          if (requestStatus !== "granted") {
            Alert.alert("Permission to access location was denied");
            throw new Error("Permission to access location was denied");
          }
        }

        // Try to get last known position first for immediate feedback
        logMain("📍 Getting last known position...");
        const lastKnownPosition = await Location.getLastKnownPositionAsync();
        if (lastKnownPosition) {
          logMain("📍 Last known position found:", lastKnownPosition.coords);
          setLocation({
            latitude: lastKnownPosition.coords.latitude,
            longitude: lastKnownPosition.coords.longitude,
            accuracy: lastKnownPosition.coords.accuracy,
            altitude: lastKnownPosition.coords.altitude ?? null,
            altitudeAccuracy: lastKnownPosition.coords.altitudeAccuracy ?? null,
            heading: lastKnownPosition.coords.heading ?? null,
            speed: lastKnownPosition.coords.speed ?? null,
          });
          // Set status to success for immediate feedback
          logMain("✅ Setting status to success (last known)");
          setStatus("success");
        }

        // Get current position for accuracy
        logMain("📍 Getting current position...");
        const position = await Location.getCurrentPositionAsync(defaultOptions);
        logMain("📍 Current position obtained:", position.coords);

        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          altitude: position.coords.altitude ?? null,
          altitudeAccuracy: position.coords.altitudeAccuracy ?? null,
          heading: position.coords.heading ?? null,
          speed: position.coords.speed ?? null,
        });

        logMain("✅ Setting status to success");
        setStatus("success");

        // Small delay to ensure state update is processed
        await new Promise((resolve) => setTimeout(resolve, 10));

        // If watching, start the subscription
        if (watch) {
          if (watchSubscription.current) {
            watchSubscription.current.remove();
          }
          logMain("📍 Starting location watch...");
          watchSubscription.current = await Location.watchPositionAsync(
            defaultOptions,
            (position) => {
              logMain("📍♻♻♻♻ WATCH Location updated:", position.coords);
              setLocation({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
                altitude: position.coords.altitude ?? null,
                altitudeAccuracy: position.coords.altitudeAccuracy ?? null,
                heading: position.coords.heading ?? null,
                speed: position.coords.speed ?? null,
              });
              // Don't change status on watch updates - keep it as success
            }
          );
        }

        logMain("🎉 Location fetch completed successfully");
      } catch (err: any) {
        const errorMsg = err.message || "Failed to get location";
        Alert.alert(errorMsg);
        logMain("❌ Location error:", errorMsg, err);
        setError(errorMsg);
        setStatus("error");

        // Auto-retry on error if enabled and retry attempts remaining
        if (autoRefreshOnError && attempt < retryAttempts) {
          logMain(
            `🔄 Retrying in ${retryDelay}ms... (${attempt + 1}/${retryAttempts})`
          );
          setTimeout(() => fetchLocation(attempt + 1), retryDelay);
        }
      }
    },
    [defaultOptions, watch, autoRefreshOnError, retryAttempts, retryDelay]
  );

  // Initialize location only once on mount
  useEffect(() => {
    if (autoRefreshOnMount && !isInitialized.current) {
      isInitialized.current = true;
      fetchLocation();
    }

    // Cleanup on unmount
    return () => {
      if (watchSubscription.current) {
        watchSubscription.current.remove();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array - runs only once

  // Focus effect with stable callback
  // const handleFocus = useCallback(() => {
  //   if (autoRefreshOnFocus && status !== "loading") {
  //     logMain("🔄 Screen focused, refreshing location...");
  //     fetchLocation();
  //   }
  // }, [autoRefreshOnFocus, status, fetchLocation]);

  // useFocusEffect(handleFocus);

  return { location, error, status, refreshLocation: fetchLocation };
};

function logMain(...args: any[]): void {
  // log(args);
}
