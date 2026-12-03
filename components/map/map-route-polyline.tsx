import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import {
  ComputeRouteOptions,
  decodePolyline,
  useComputeRoute,
} from "@/@package/shared/lib/api/routes.query";
import { LocationCoords } from "@/@package/shared/types";
import React, { useMemo, useRef } from "react";
import { Polyline } from "react-native-maps";

type RouteVariant = "active" | "context";

interface Props {
  origin?: LocationCoords | null;
  destination?: LocationCoords | null;
  /**
   * "active" = the leg the user is currently travelling (primary stroke).
   * "context" = supporting leg (e.g. pickup→dropoff while en route), muted.
   */
  variant?: RouteVariant;
  strokeColor?: string;
  strokeWidth?: number;
  travelMode?: ComputeRouteOptions["travelMode"];
  routingPreference?: ComputeRouteOptions["routingPreference"];
  /** Disable the query (terminal states, missing coords). */
  enabled?: boolean;
  staleTime?: number;
  refetchInterval?: number;
  /**
   * Start connector: live coordinate (e.g. driver puck) → road-snapped route
   * start. The Routes API snaps the origin to the nearest road, so the decoded
   * polyline rarely starts exactly under the marker.
   */
  leadCoordinate?: LocationCoords | null;
  /**
   * End connector: road-snapped route end → destination marker (pickup/dropoff).
   * Active legs only; ignored when `variant="context"`.
   */
  endConnector?: LocationCoords | null;
}

const COORD_EPSILON = 1e-6;

/** Two-point segment when `from` and `to` differ; null if duplicate or missing. */
const buildConnector = (
  from: LocationCoords | null | undefined,
  to: LocationCoords | null | undefined,
): LocationCoords[] | null => {
  if (!from || !to) return null;
  const isDuplicate =
    Math.abs(from.latitude - to.latitude) < COORD_EPSILON &&
    Math.abs(from.longitude - to.longitude) < COORD_EPSILON;
  if (isDuplicate) return null;
  return [
    { latitude: from.latitude, longitude: from.longitude },
    { latitude: to.latitude, longitude: to.longitude },
  ];
};

/**
 * MapRoutePolyline — backend Routes API driven polyline.
 *
 * Replaces the deprecated `MapRouteDirections` (Google Directions `directions/json`).
 * Fetches an encoded polyline via `useComputeRoute` and renders it with design
 * tokens. Renders nothing while loading / on failure (graceful empty state).
 */
export const MapRoutePolyline: React.FC<Props> = ({
  origin,
  destination,
  variant = "active",
  strokeColor,
  strokeWidth,
  travelMode,
  routingPreference,
  enabled = true,
  staleTime,
  refetchInterval,
  leadCoordinate,
  endConnector,
}) => {
  const { colors } = useThemeColor();

  const { data } = useComputeRoute(origin, destination, {
    travelMode,
    routingPreference,
    enabled,
    staleTime,
    refetchInterval,
  });

  const coordinates = useMemo(
    () => (data?.encodedPolyline ? decodePolyline(data.encodedPolyline) : []),
    [data?.encodedPolyline],
  );

  // Retain the last valid polyline so the line doesn't flicker or disappear
  // while a new route is being fetched or when the backend momentarily returns
  // an empty/failed response. The displayed coordinates only update once a new
  // valid set (>= 2 points) arrives from the backend.
  const lastCoordsRef = useRef<LocationCoords[]>([]);
  if (coordinates.length >= 2) {
    lastCoordsRef.current = coordinates;
  }
  const baseCoordinates =
    coordinates.length >= 2 ? coordinates : lastCoordsRef.current;

  const isContext = variant === "context";

  // Google-Maps-style connectors: subtle dotted segments at route start/end,
  // kept separate from the bold main line. Skipped on context legs.
  const startConnector = useMemo(() => {
    if (isContext || baseCoordinates.length < 2) return null;
    return buildConnector(leadCoordinate, baseCoordinates[0]);
  }, [isContext, baseCoordinates, leadCoordinate]);

  const endConnectorSegment = useMemo(() => {
    if (isContext || baseCoordinates.length < 2) return null;
    const last = baseCoordinates[baseCoordinates.length - 1];
    return buildConnector(last, endConnector);
  }, [isContext, baseCoordinates, endConnector]);

  if (baseCoordinates.length < 2) return null;

  const resolvedColor =
    strokeColor ??
    (isContext ? colors.foregroundSecondary : colors.destructive);
  const resolvedWidth = strokeWidth ?? (isContext ? 4 : 6);
  const connectorWidth = Math.max(resolvedWidth - 2, 3);

  const renderConnector = (coords: LocationCoords[], key: string) => (
    <Polyline
      key={key}
      coordinates={coords}
      strokeWidth={connectorWidth}
      strokeColor={colors.foregroundSecondary}
      lineCap="round"
      lineJoin="round"
      lineDashPattern={[1, 9]}
      zIndex={1}
      geodesic
    />
  );

  return (
    <>
      {startConnector ? renderConnector(startConnector, "start-connector") : null}
      {endConnectorSegment
        ? renderConnector(endConnectorSegment, "end-connector")
        : null}

      {/* Main leg — solid, rounded. Context is a thinner muted solid (no dashes). */}
      <Polyline
        coordinates={baseCoordinates}
        strokeWidth={resolvedWidth}
        strokeColor={resolvedColor}
        lineCap="round"
        lineJoin="round"
        zIndex={isContext ? 1 : 2}
        geodesic
      />
    </>
  );
};

export default MapRoutePolyline;
