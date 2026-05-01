import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { shadows } from "@/@package/shared/lib/styles.util";
import { log } from "@/@package/shared/lib/utils";
import { LocationCoords } from "@/@package/shared/types";
import { env } from "@/config/env";
import { Ionicons } from "@expo/vector-icons";
import Feather from "@expo/vector-icons/build/Feather";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  DimensionValue,
  Linking,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { CustomRouteMarker } from "./custom-route-marker";
import MapRouteDirections from "./map-route-directions";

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

type DeliveryMapProps = {
  dropoff: LocationCoords;
  pickup: LocationCoords;
  driver: LocationCoords;
  height?: DimensionValue;
  showRoute?: boolean;
  mode: "pickup" | "dropoff"; // Navigation mode
  children?: React.ReactNode;
};

export default function DeliveryMap({
  dropoff,
  pickup,
  driver,
  height,
  showRoute = true,
  mode,
  children,
}: DeliveryMapProps) {
  const [region] = useState<LocationCoords>(driver);
  const { colors } = useThemeColor();
  const mapRef = useRef<MapView>(null); // ref to the map view

  const [focusPoint, setFocusPoint] = useState<
    "pickup" | "dropoff" | "driver" | "all"
  >("all");

  const fitAllPointsOnScreen = useCallback(() => {
    if (!mapRef.current || !pickup || !dropoff) return;

    // Use the built-in fitToCoordinates method for perfect bounds calculation
    const coordinates =
      mode === "dropoff" ? [pickup, dropoff] : [driver, pickup];

    mapRef.current.fitToCoordinates(coordinates, {
      // edgePadding: {
      //   top: 50,
      //   right: 10,
      //   bottom: 10,
      //   left: 50,
      // },
      animated: true,
    });
  }, [pickup, dropoff, mode, driver]);

  useEffect(() => {
    // Calculate the region to display based on the focus point
    // let newRegion: LocationCoords;

    // newRegion = calculateGeoCenter(
    //   mode === "dropoff" ? [dropoff, pickup] : [user, pickup]
    // );

    // setRegion(newRegion);

    // Auto-zoom to fit all locations on screen on initial load
    if (mapRef.current && pickup && dropoff) {
      setTimeout(() => {
        fitAllPointsOnScreen();
      }, 800); // Increased delay to ensure map is fully loaded
    }
  }, [dropoff, pickup, fitAllPointsOnScreen]);

  const toggleFocusMode = () => {
    const focusOrder: ("pickup" | "dropoff" | "driver" | "all")[] = [
      "pickup",
      "dropoff",
      "driver",
      "all",
    ];
    const currentIndex = focusOrder.indexOf(focusPoint);
    const nextIndex = (currentIndex + 1) % focusOrder.length;
    const nextFocus = focusOrder[nextIndex];

    setFocusPoint(nextFocus);

    // Animate to the focused location
    switch (nextFocus) {
      case "driver":
        if (driver) {
          mapRef.current?.fitToCoordinates([driver], {
            animated: true,
          });
        }
        break;
      case "pickup":
        if (pickup) {
          // Use fitToSuppliedMarkers for precise marker focus
          mapRef.current?.fitToSuppliedMarkers(["pickup-marker"], {
            // edgePadding: {
            //   top: 150,
            //   right: 150,
            //   bottom: 150,
            //   left: 150,
            // },
            animated: true,
          });
        }
        break;
      case "dropoff":
        if (dropoff) {
          // Use fitToSuppliedMarkers for precise marker focus
          mapRef.current?.fitToSuppliedMarkers(["dropoff-marker"], {
            // edgePadding: {
            //   top: 150,
            //   right: 150,
            //   bottom: 150,
            //   left: 150,
            // },
            animated: true,
          });
        }
        break;
      case "all":
        fitAllPointsOnScreen(); // Use the fit function for overview
        break;
    }
  };

  const getFocusIcon = () => {
    switch (focusPoint) {
      case "driver":
        return "user-check";
      case "pickup":
        return "map-pin";
      case "dropoff":
        return "navigation";
      case "all":
        return "maximize-2";
      default:
        return "navigation";
    }
  };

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
          <ActivityIndicator size="large" color={colors.tertiary} />
          <Text className="text-foreground-primary text-sm font-medium">
            Setting up routes...
          </Text>
        </View>
      </View>
    );
  }

  log({ driver, pickup, dropoff })

  return (
    <View
      style={{ height }}
      className={`bg-lime-500 ${!height ? "flex-1" : ""}`}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={{ flex: 1 }}
        initialRegion={{
          ...region,
          latitudeDelta: pickup?.latitudeDelta || 0.005,
          longitudeDelta: pickup?.longitudeDelta || 0.005,
        }}
        showsUserLocation={!!driver}
        followsUserLocation={mode === "pickup"}
        userInterfaceStyle="light"
        googleMapId="22b48b15885c210934474eec"
        showsMyLocationButton={false}
        // darkmap
        loadingEnabled
        // zoomControlEnabled={true}
        showsIndoorLevelPicker
        showsIndoors
        // label
        showsCompass
        mapPadding={{
          top: 100,
          bottom: 100,
          left: 10,
          right: 10,
        }}>
        {/* Driver */}
        {/* <Marker
          coordinate={driver}
          title="Driver Location"
          description="Drivers current location"
          identifier="driver-marker">
          <CustomRouteMarker icon="user-check" variant="driver" />
        </Marker> */}

        {/* Origin */}

        {pickup && (
          <Marker
            coordinate={pickup}
            title="Restaurant Store Location"
            description="This is the restaurant store and pickup location"
            identifier="pickup-marker">
            <CustomRouteMarker icon="map-pin" variant="origin">
              <Ionicons name="storefront" size={24} color="black" />
            </CustomRouteMarker>
          </Marker>
        )}

        {/* Destination */}
        {dropoff && (
          <Marker
            coordinate={dropoff}
            title="Customer Delivery Location"
            description="This is the customer delivery location"
            identifier="dropoff-marker">
            <CustomRouteMarker icon="user-check" variant="destination" />
          </Marker>
        )}

        {/* BLOCK: Route Rendering */}
        {showRoute && dropoff && pickup && (
          <>
            {/* <MapViewRoute
              origin={{
                latitude: origin.latitude,
                longitude: origin.longitude,
              }}
              destination={{
                latitude: destination.latitude,
                longitude: destination.longitude,
              }}
              apiKey={env.GOOGLE_MAPS_API_KEY}
              strokeWidth={4}
              strokeColor="hotpink"
            /> */}
          </>
        )}

        <MapRouteDirections
          apiKey={env.GOOGLE_MAPS_API_KEY}
          origin={mode === "pickup" ? driver : pickup}
          destination={mode === "pickup" ? pickup : dropoff}
        // strokeColor="green"
        />

        {mode === "dropoff" && (
          <MapRouteDirections
            apiKey={env.GOOGLE_MAPS_API_KEY}
            origin={driver}
            destination={pickup}
            strokeColor="green"
          />
        )}
        {children}
      </MapView>

      {/* Button to Toggle focus mode */}
      <TouchableOpacity
        onPress={toggleFocusMode}
        className="absolute top-1/2 right-4 bg-foreground p-4 rounded-2xl"
        style={shadows.md}>
        {/* Change Icon Base on focus mode */}
        <Feather
          name={getFocusIcon()}
          size={16}
          color={colors.background}
          strokeWidth={1}
        />
      </TouchableOpacity>
    </View>
  );
}
