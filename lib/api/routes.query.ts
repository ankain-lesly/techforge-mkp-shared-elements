import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { LocationCoords } from "@/@package/shared/types";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

/**
 * Routes API (backend-proxied Google Routes API).
 *
 * Replaces the deprecated client-side Google Directions / Distance Matrix calls
 * (`map-route-directions.tsx`, `useDistanceMatrix`). The backend endpoint
 * `POST /api/v1/addresses/routes/compute` proxies Google Routes API and returns
 * a mobile-friendly shape with an encoded polyline + duration/distance.
 */

export type TravelMode = "DRIVE" | "WALK" | "BICYCLE" | "TWO_WHEELER";
export type RoutingPreference =
  | "TRAFFIC_UNAWARE"
  | "TRAFFIC_AWARE"
  | "TRAFFIC_AWARE_OPTIMAL";

export interface ComputeRouteResult {
  distanceMeters: number;
  durationSeconds: number;
  encodedPolyline: string;
  computedAt: string;
}

export interface ComputeRouteOptions {
  travelMode?: TravelMode;
  routingPreference?: RoutingPreference;
  /** Disable the query (e.g. terminal delivery state). */
  enabled?: boolean;
  /** Override default staleTime (ms). */
  staleTime?: number;
  /** Refetch interval (ms) — used for live driver legs. */
  refetchInterval?: number;
}

// ============================================
// Cache key — rounded coords (≈11m precision)
// ============================================
const roundCoord = (coord: number) => Math.round(coord * 10000) / 10000;

export const routeCacheKey = (
  origin: LocationCoords,
  destination: LocationCoords,
): string =>
  `${roundCoord(origin.latitude)},${roundCoord(origin.longitude)}_${roundCoord(
    destination.latitude,
  )},${roundCoord(destination.longitude)}`;

// ============================================
// Polyline decoder (Google encoded polyline → coords)
// Moved from legacy map-route-directions.tsx.
// ============================================
export const decodePolyline = (encoded: string): LocationCoords[] => {
  if (!encoded) return [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  const coordinates: LocationCoords[] = [];

  while (index < encoded.length) {
    let b: number;
    let shift = 0;
    let result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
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
// Request
// ============================================
export const computeRoute = async (
  origin: LocationCoords,
  destination: LocationCoords,
  options?: Pick<ComputeRouteOptions, "travelMode" | "routingPreference">,
): Promise<ComputeRouteResult> => {
  return await makeRequest<ComputeRouteResult>(
    "POST",
    "/addresses/routes/compute",
    {
      origin: { latitude: origin.latitude, longitude: origin.longitude },
      destination: {
        latitude: destination.latitude,
        longitude: destination.longitude,
      },
      travelMode: options?.travelMode,
      routingPreference: options?.routingPreference,
    },
  );
};

// ============================================
// useComputeRoute — raw route (polyline + duration/distance)
// ============================================
export const useComputeRoute = (
  origin?: LocationCoords | null,
  destination?: LocationCoords | null,
  options?: ComputeRouteOptions,
) => {
  const enabled = !!origin && !!destination && (options?.enabled ?? true);

  return useQuery({
    queryKey: [
      "routes",
      "compute",
      origin && destination ? routeCacheKey(origin, destination) : "idle",
      options?.travelMode ?? "DRIVE",
      options?.routingPreference ?? "TRAFFIC_AWARE",
    ].filter(Boolean),
    queryFn: () =>
      computeRoute(origin!, destination!, {
        travelMode: options?.travelMode,
        routingPreference: options?.routingPreference,
      }),
    enabled,
    // Live driver legs change often; default to a short-but-not-spammy window.
    staleTime: options?.staleTime ?? 2 * 60 * 1000,
    refetchInterval: options?.refetchInterval ?? false,
    retry: 1,
    // Keep the last route/ETA on screen while a new one loads (driver moved →
    // new query key). Prevents the ETA chip flashing "-- • (--)" and the
    // polyline blanking between fetches.
    placeholderData: keepPreviousData,
  });
};

// ============================================
// useRouteEta — formatted distance + duration text for ETA chips / sheet
// Returns the same { distance, duration } shape as the legacy useDistanceMatrix
// so call sites can swap with minimal change.
// ============================================
export interface RouteEta {
  distance: { text: string; meters: number };
  duration: { text: string; seconds: number };
  encodedPolyline: string;
  computedAt: string;
}

const formatDistance = (meters: number): string => {
  if (!Number.isFinite(meters) || meters <= 0) return "--";
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(meters < 10000 ? 1 : 0)} km`;
};

const formatDuration = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds <= 0) return "--";
  const totalMinutes = Math.round(seconds / 60);
  if (totalMinutes < 1) return "<1 min";
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes > 0 ? `${hours} hr ${minutes} min` : `${hours} hr`;
};

export const toRouteEta = (data: ComputeRouteResult): RouteEta => ({
  distance: {
    text: formatDistance(data.distanceMeters),
    meters: data.distanceMeters,
  },
  duration: {
    text: formatDuration(data.durationSeconds),
    seconds: data.durationSeconds,
  },
  encodedPolyline: data.encodedPolyline,
  computedAt: data.computedAt,
});

export const useRouteEta = (
  origin?: LocationCoords | null,
  destination?: LocationCoords | null,
  options?: ComputeRouteOptions,
) => {
  const query = useComputeRoute(origin, destination, options);
  const data: RouteEta | undefined = query.data
    ? toRouteEta(query.data)
    : undefined;

  return { ...query, data };
};
