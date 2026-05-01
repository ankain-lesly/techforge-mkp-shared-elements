import { useThemeColor } from "@/hooks/useThemeColor";
import { calculateGeoCenter, log } from "@/lib/utils";
import { LocationCoords } from "@/types";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  DimensionValue,
  Linking,
  Platform,
  Text,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";

export const openGoogleOrAppleMaps = async (
  destination: LocationCoords,
  origin?: LocationCoords
) => {
  const { latitude: destLat, longitude: destLng } = destination;
  const { latitude: originLat, longitude: originLng } = origin || {};

  // Construct Google Maps URL
  let googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=$${destLat},${destLng}&travelmode=driving`;
  if (origin) {
    googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}&travelmode=driving`;
  }

  // Construct Apple Maps URL (iOS only)
  let appleMapsUrl = `http://maps.apple.com/?daddr=${destLat},${destLng}`;
  if (origin) {
    appleMapsUrl = `http://maps.apple.com/?saddr=${originLat},${originLng}&daddr=${destLat},${destLng}`;
  }

  // Try to open Google Maps first
  try {
    const supportedGoogle = await Linking.canOpenURL(googleMapsUrl);
    if (supportedGoogle) {
      console.log("Opening Google Maps:", googleMapsUrl);
      await Linking.openURL(googleMapsUrl);
      return; // Successfully opened Google Maps
    }
  } catch (error) {
    console.error("Error opening Google Maps:", error);
  }

  // If Google Maps failed or isn't installed, try Apple Maps (if on iOS)
  if (Platform.OS === "ios") {
    try {
      const supportedApple = await Linking.canOpenURL(appleMapsUrl);
      if (supportedApple) {
        console.log("Opening Apple Maps:", appleMapsUrl);
        await Linking.openURL(appleMapsUrl);
        return; // Successfully opened Apple Maps
      }
    } catch (error) {
      console.error("Error opening Apple Maps:", error);
    }
  }

  // If neither could be opened
  Alert.alert(
    "No Map App Found",
    "Please install Google Maps or enable Apple Maps to get directions.",
    [{ text: "OK" }]
  );
};

// Replace with your actual Google Maps Directions API Key
// const GOOGLE_API_KEY = "AIzaSyCl2wtzcjTd1ekKgpNNgQRNuqRjtM8qRic";
// const GOOGLE_API_KEY = "AIzaSyDbx9_WnCW_0ukzhMm3RAkZ4CesPMRm4W0";

type DeliveryMapProps = {
  pickupCoordinates: LocationCoords;
  dropoffCoordinates: LocationCoords;
  userLocation?: LocationCoords;
  height?: DimensionValue;
  showRoute?: boolean;
  focusPoint?: "pickup" | "dropoff" | "user" | "all";
  // directions?: "pickup" | "dropoff" | "all";
};

export default function DeliveryMap({
  pickupCoordinates,
  dropoffCoordinates,
  userLocation,
  height = 200,
  showRoute = false,
  focusPoint = "all",
  // directions = "pickup",
}: DeliveryMapProps) {
  const [region, setRegion] = useState<LocationCoords>();
  const { colors } = useThemeColor();
  const [routeCoordinates, setRouteCoordinates] = useState<LocationCoords[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Calculate the region to display based on the focus point
    let newRegion: LocationCoords;

    if (focusPoint === "pickup") {
      // newRegion = {
      //   latitude: pickupCoordinates.latitude,
      //   longitude: pickupCoordinates.longitude,
      //   latitudeDelta: 0.01,
      //   longitudeDelta: 0.01,
      // };
      newRegion = calculateGeoCenter([pickupCoordinates, userLocation]);
    } else if (focusPoint === "dropoff") {
      // newRegion = {
      //   latitude: dropoffCoordinates.latitude,
      //   longitude: dropoffCoordinates.longitude,
      //   latitudeDelta: 0.01,
      //   longitudeDelta: 0.01,
      // };

      // newRegion = calculateGeoCenter([dropoffCoordinates, userLocation]);
      newRegion = calculateGeoCenter([dropoffCoordinates, pickupCoordinates]);
    } else if (focusPoint === "user" && userLocation) {
      newRegion = {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
    } else {
      // Calculate the center and span to include all points
      const points = [pickupCoordinates, dropoffCoordinates];
      if (userLocation) points.push(userLocation);

      newRegion = calculateGeoCenter(points);
    }

    setRegion(newRegion);

    // Generate a mock route between pickup and dropoff
    if (showRoute) {
      generateMockRoute(pickupCoordinates, dropoffCoordinates);
    } else {
      setIsLoading(false);
    }
  }, [
    pickupCoordinates,
    dropoffCoordinates,
    userLocation,
    focusPoint,
    showRoute,
  ]);

  // Generate a mock route with intermediate points
  const generateMockRoute = (start: LocationCoords, end: LocationCoords) => {
    setIsLoading(true);

    // Simulate API call delay
    setTimeout(() => {
      const numPoints = 8; // Number of intermediate points
      const route = [];

      route.push(start);

      for (let i = 1; i < numPoints; i++) {
        const ratio = i / numPoints;

        // Add some randomness to make it look like a real route
        const jitter = 0.002 * (Math.random() - 0.5);

        const lat =
          start.latitude + (end.latitude - start.latitude) * ratio + jitter;
        const lng =
          start.longitude + (end.longitude - start.longitude) * ratio + jitter;

        route.push({
          latitude: lat,
          longitude: lng,
        });
      }

      route.push(end);
      setRouteCoordinates(route);
      setIsLoading(false);
    }, 1000);
  };

  log({
    region,
    userLocation,
    pickupCoordinates,
    dropoffCoordinates,
    focusPoint,
  });

  if (!region) {
    return (
      <View
        style={{
          height,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#f3f4f6",
        }}>
        <View className="flex-row items-center gap-x-4">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-dark-soft text-sm font-medium">
            Setting up routes...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ height }} className="bg-lime-500 flex-1">
      <MapView
        provider={PROVIDER_GOOGLE}
        style={{ flex: 1 }}
        region={{
          ...region,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation={!!userLocation}
        followsUserLocation={focusPoint === "user"}
        userInterfaceStyle="dark"
        loadingEnabled
        zoomControlEnabled={true}
        showsCompass
        mapPadding={{
          top: 110,
          bottom: 110,
          left: 10,
          right: 10,
        }}>
        {/* Pickup Marker */}
        <Marker
          coordinate={pickupCoordinates}
          title="Pickup Location"
          description="Pickup point"
          pinColor="green"
          nativeID="pickup-marker"
        />
        {/* <View className="bg-green-700 p-2 rounded-full">
            <Feather name="map-pin" size={16} color="white" />
          </View>
        </Marker> */}

        {/* Dropoff Marker */}
        <Marker
          coordinate={dropoffCoordinates}
          title="Dropoff Location"
          description="Delivery destination"
          pinColor="red"
          nativeID="dropoff-marker"
        />

        {/* <View className="bg-red-500 p-2 rounded-full">
            <Feather name="map-pin" size={16} color="white" />
          </View>
        </Marker> */}

        {/* Dropoff Marker */}
        {userLocation && (
          <Marker
            coordinate={userLocation}
            title="Driver Location"
            description="Drivers current location"
            pinColor="red"
            nativeID="user-marker"
          />
        )}
        {/* <View className="bg-purple-800 p-2 rounded-full">
              <Feather name="navigation" size={16} color="white" />
            </View>
          </Marker> */}

        {/* Route */}
        {/* <MapViewRoute
          origin={focusPoint === "pickup" ? userLocation! : pickupCoordinates!}
          destination={
            focusPoint === "pickup" ? pickupCoordinates : dropoffCoordinates
          }
          apiKey={GOOGLE_API_KEY}
          strokeWidth={4}
          strokeColor="blue"
        /> */}

        {/* <MapRouteDirections
          origin={focusPoint === "pickup" ? userLocation! : pickupCoordinates!}
          destination={
            focusPoint === "pickup" ? pickupCoordinates : dropoffCoordinates
          }
          apiKey={GOOGLE_API_KEY}
        /> */}
      </MapView>

      {/* Loading Indicator for Route */}
      {/* {showRoute && isLoading && (
        <View className="absolute top-2 right-2 bg-light p-2 rounded-lg issue__shadow-sm">
          <ActivityIndicator size="small" color="#3B82F6" />
          <Text className="text-xs text-dark-soft mt-1">Loading route...</Text>
        </View>
      )} */}
    </View>
  );
}
