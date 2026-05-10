import { LocationCoords } from "@/@package/shared/types";
import { env } from "@/config/env";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

interface RouteInfo {
  distance: {
    text: string; // "2.5 km"
    meters: number; // 2500
  };
  duration: {
    text: string; // "8 mins"
    seconds: number; // 480
  };
  status: "OK" | "NOT_FOUND" | "ZERO_RESULTS";
}

interface DistanceMatrixResponse {
  rows: {
    elements: {
      distance: {
        text: string;
        value: number;
      };
      duration: {
        text: string;
        value: number;
      };
      status: string;
    }[];
  }[];
  status: string;
}

// Fetch distance matrix from Google API
const fetchDistanceMatrix = async (
  origin: LocationCoords,
  destination: LocationCoords,
  mode: "driving" | "walking" | "bicycling" | "transit" = "driving",
): Promise<RouteInfo> => {
  if (!origin || !destination)
    throw new Error("Provide full location addresses");

  const origins = `${origin.latitude},${origin.longitude}`;
  const destinations = `${destination.latitude},${destination.longitude}`;
  const apiKey = env.GOOGLE_MAPS_API_KEY;

  if (!apiKey || apiKey.trim() === "") {
    throw new Error("Google Maps API key not configured");
  }

  const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${origins}&destinations=${destinations}&mode=${mode}&key=${apiKey}`;

  const response = await axios.get<DistanceMatrixResponse>(url, {
    timeout: 10000,
  });

  if (
    response.data.status !== "OK" ||
    !response.data.rows ||
    response.data.rows.length === 0
  ) {
    throw new Error(`API status: ${response.data.status}`);
  }

  const row = response.data.rows[0];

  if (!row.elements || row.elements.length === 0) {
    throw new Error("No route elements found in API response");
  }
  const element = row.elements[0];

  if (element.status === "OK") {
    return {
      distance: {
        text: element.distance.text,
        meters: element.distance.value,
      },
      duration: {
        text: element.duration.text,
        seconds: element.duration.value,
      },
      status: "OK",
    };
  }

  return {
    distance: { text: "-", meters: 0 },
    duration: { text: "-", seconds: 0 },
    status: element.status as RouteInfo["status"],
  };
};

export const useDistanceMatrix = (
  origin?: LocationCoords | null,
  destination?: LocationCoords | null,
  mode: "driving" | "walking" | "bicycling" | "transit" = "driving",
) => {
  // if (!origin || !destination) return { data: null }

  return useQuery({
    queryKey: ["distance-matrix", origin, destination, mode],
    queryFn: () => fetchDistanceMatrix(origin!, destination!, mode),
    enabled: !!origin && !!destination,
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 2 * 60 * 1000, // 1 hour
  });
};
