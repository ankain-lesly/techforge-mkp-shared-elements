import { log } from "@/@package/shared/lib/utils";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import React from "react";
import { Polyline } from "react-native-maps";

interface LocationCoords {
  latitude: number;
  longitude: number;
}

interface Props {
  origin: LocationCoords;
  destination: LocationCoords;
  apiKey: string;
  strokeColor?: string;
}

// ============================================
// 🔧 Utilities
// ============================================

const generateCacheKey = (
  origin: LocationCoords,
  destination: LocationCoords
): string => {
  const roundCoord = (coord: number) => Math.round(coord * 10000) / 10000;
  const originKey = `${roundCoord(origin.latitude)},${roundCoord(
    origin.longitude
  )}`;
  const destKey = `${roundCoord(destination.latitude)},${roundCoord(
    destination.longitude
  )}`;
  // log("Cache Key", `route_${originKey}_to_${destKey}`);
  return `route_${originKey}_to_${destKey}`;
};

const decodePolyline = (t: string) => {
  let index = 0,
    lat = 0,
    lng = 0;
  const coordinates = [];

  while (index < t.length) {
    let b,
      shift = 0,
      result = 0;
    do {
      b = t.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;
    do {
      b = t.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlng = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    coordinates.push({
      latitude: lat / 1e5,
      longitude: lng / 1e5,
    });
  }

  return coordinates;
};

// ============================================
// 🚀 React Query Hook (Only Memory Cache)
// ============================================

const useRoute = (
  origin: LocationCoords,
  destination: LocationCoords,
  apiKey: string
) => {
  return useQuery({
    queryKey: ["route", generateCacheKey(origin, destination)],
    queryFn: async () => {
      log("Fetching route from API");

      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}&key=${apiKey}`;

      const response = await axios.get(url);
      const data = response.data;

      if (data.status === "OK" && data.routes.length > 0) {
        const polyline = data.routes[0].overview_polyline.points;
        const decoded = decodePolyline(polyline);
        return decoded;
      }

      log("🚨 No route found", data);
      throw new Error("No route found");
    },
    enabled: !!origin && !!destination,
    // staleTime: 30 * 60 * 1000, // 30 minutes
    // cacheTime: 60 * 60 * 1000, // 1 hour in memory
    retry: 1,
  });
};

// ============================================
// 🧭 Component
// ============================================

const MapRouteDirections: React.FC<Props> = ({
  origin,
  destination,
  apiKey,
  strokeColor = "hotpink",
}) => {
  const {
    data: routeCoordinates,
    isLoading,
    isError,
    error,
  } = useRoute(origin, destination, apiKey);

  if (isLoading || !routeCoordinates?.length) return null;
  if (isError) {
    log("Route fetch error", error);
    return null;
  }

  return (
    <Polyline
      coordinates={routeCoordinates}
      strokeWidth={6}
      strokeColor={strokeColor}
      lineCap="round"
      lineJoin="round"
    />
  );
};

export default MapRouteDirections;
