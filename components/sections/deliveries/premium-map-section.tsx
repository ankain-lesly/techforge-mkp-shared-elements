import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { shadows } from "@/@package/shared/lib/styles.util";
import { getDistanceInMeters } from "@/@package/shared/lib/utils";
import { LocationCoords } from "@/@package/shared/types";
import { Feather } from "@expo/vector-icons";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Dimensions,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import MapView, { PROVIDER_GOOGLE, type Region } from "react-native-maps";
import { HIDE_MAP_LABELS_STYLE } from "../../../lib/map/minimal-map-style";
import { MapRoutePolyline } from "../../map/map-route-polyline";
import { DriverMarker, DropoffMarker, PickupMarker } from "../../map/markers";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

type FocusPoint = "all" | "pickup" | "dropoff" | "driver";

export interface PremiumMapSectionProps {
  /** "driver" follows self (native dot); "customer" follows the driver pin. */
  variant: "driver" | "customer";
  /** Active leg endpoint selector — drives both personas. */
  mode: "pickup" | "dropoff";
  /** Live origin of the active leg (driver position) in BOTH modes. */
  driver?: LocationCoords | null;
  pickup?: LocationCoords | null;
  dropoff?: LocationCoords | null;
  /** Vendor logo on the pickup marker card. */
  pickupLogoUrl?: string | null;
  /** GPS heading for the driver puck (customer variant). */
  heading?: number | null;
  /** Delivery active — drives the driver pulse + live route refetch. */
  active?: boolean;
  /** Show the faded pickup→dropoff context leg. Default true. */
  showContextRoute?: boolean;
  /** Bottom sheet height (px) → dynamic mapPadding.bottom. */
  sheetHeight?: number;
  /** Hide POI/transit/label clutter on the map. Default false. */
  hideLabels?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Floating overlays (header, ETA chip) rendered above the map. */
  children?: React.ReactNode;
}

const DEFAULT_DELTA = 0.02;

// GPS jitter clamp: ignore sub-threshold wobble and very low-accuracy fixes so
// the driver puck glides smoothly instead of teleporting around the map.
const MIN_MOVE_METERS = 4;
const MAX_ACCURACY_METERS = 60;

/**
 * Smooths a noisy GPS coordinate stream: keeps the last accepted fix unless the
 * new fix moved more than `MIN_MOVE_METERS` and is not a low-accuracy outlier.
 * The marker's own AnimatedRegion then interpolates between accepted fixes.
 */
const useStableCoordinate = (
  raw?: LocationCoords | null,
): LocationCoords | null => {
  const [stable, setStable] = useState<LocationCoords | null>(raw ?? null);
  const lastRef = useRef<LocationCoords | null>(raw ?? null);

  useEffect(() => {
    if (!raw) return;
    const last = lastRef.current;
    if (!last) {
      lastRef.current = raw;
      setStable(raw);
      return;
    }
    // Drop very low-accuracy fixes once we already have a position.
    if (raw.accuracy != null && raw.accuracy > MAX_ACCURACY_METERS) return;
    // Ignore jitter below the movement threshold.
    if (getDistanceInMeters(last, raw) < MIN_MOVE_METERS) return;
    lastRef.current = raw;
    setStable(raw);
    // Depend on primitive coords, not the object identity, to avoid churn.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw?.latitude, raw?.longitude, raw?.accuracy]);

  return stable;
};

const regionFrom = (coords: LocationCoords[]): Region | undefined => {
  const valid = coords.filter(Boolean);
  if (valid.length === 0) return undefined;

  const lats = valid.map((c) => c.latitude);
  const lngs = valid.map((c) => c.longitude);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max((maxLat - minLat) * 1.6, DEFAULT_DELTA),
    longitudeDelta: Math.max((maxLng - minLng) * 1.6, DEFAULT_DELTA),
  };
};

/**
 * PremiumMapSection — shared delivery map for driver navigation + customer tracking.
 *
 * Active leg origin is always the live `driver` position; only the destination
 * changes with `mode` (pickup vs dropoff). The pickup→dropoff context leg is
 * rendered faded when relevant (see route/mode matrix in the plan).
 */
export const PremiumMapSection: React.FC<PremiumMapSectionProps> = ({
  variant,
  mode,
  driver,
  pickup,
  dropoff,
  pickupLogoUrl,
  heading,
  active = true,
  showContextRoute = true,
  sheetHeight,
  hideLabels = false,
  style,
  children,
}) => {
  const { colors } = useThemeColor();
  const mapRef = useRef<MapView>(null);
  const hasFitted = useRef(false);
  const [focusPoint, setFocusPoint] = useState<FocusPoint>("all");

  // Clamp GPS noise so the driver puck (and the route lead) stay stable.
  const stableDriver = useStableCoordinate(driver);

  const activeOrigin = stableDriver;
  const activeDestination =
    mode === "pickup" ? (pickup ?? null) : (dropoff ?? null);

  // Context leg shown for every persona/phase except a driver heading to pickup.
  const showContext =
    showContextRoute &&
    !!pickup &&
    !!dropoff &&
    !(variant === "driver" && mode === "pickup");

  const bottomPadding = sheetHeight ?? Math.round(SCREEN_HEIGHT * 0.35);

  // Derive initial region once from whatever coords exist at mount — no stale state.
  const [initialRegion] = useState<Region | undefined>(() =>
    regionFrom(
      [activeOrigin, activeDestination, pickup, dropoff].filter(
        (c): c is LocationCoords => !!c,
      ),
    ),
  );

  const fitAll = useCallback(
    (animated = true) => {
      const coords = [activeOrigin, activeDestination, pickup, dropoff].filter(
        (c): c is LocationCoords => !!c,
      );
      if (!mapRef.current || coords.length === 0) return;

      if (coords.length === 1) {
        mapRef.current.animateToRegion(
          {
            ...coords[0],
            latitudeDelta: DEFAULT_DELTA,
            longitudeDelta: DEFAULT_DELTA,
          },
          animated ? 600 : 0,
        );
        return;
      }

      mapRef.current.fitToCoordinates(coords, {
        edgePadding: {
          top: 130,
          right: 12,
          // bottom: bottomPadding + 60,
          bottom: 0,
          left: 12,
        },
        animated,
      });
    },
    [activeOrigin, activeDestination, pickup, dropoff],
  );

  const focusOn = useCallback(
    (point: FocusPoint) => {
      if (!mapRef.current) return;

      // Helper to focus on a single coordinate
      const single = (coord?: LocationCoords | null) => {
        if (!coord) return;
        mapRef.current?.animateToRegion(
          {
            ...coord,
            latitudeDelta: DEFAULT_DELTA / 2,
            longitudeDelta: DEFAULT_DELTA / 2,
          },
          600,
        );
      };

      // Helper to fit to multiple coordinates (with defaults for edge cases)
      const multi = (coords: LocationCoords[]) => {
        const filtered = coords.filter((c): c is LocationCoords => !!c);
        if (!mapRef.current || filtered.length === 0) return;
        mapRef.current.fitToCoordinates(filtered, {
          edgePadding: {
            top: 130,
            right: 12,
            bottom: 0,
            left: 12,
          },
          animated: true,
        });
      };

      // Modified logic according to prompt instructions
      switch (point) {
        case "pickup":
          if (stableDriver && pickup) multi([stableDriver, pickup]);
          break;
        case "dropoff":
          if (stableDriver && dropoff) multi([stableDriver, dropoff]);
          break;
        // Disable "driver" case (do nothing)
        // case "driver":
        //   single(stableDriver);
        // Intentionally disabled as per instructions
        // break;
        default:
          fitAll();
      }
    },
    [pickup, dropoff, stableDriver, fitAll],
  );

  // Fit once coords first become available.
  useEffect(() => {
    if (hasFitted.current) return;
    if (activeDestination || activeOrigin || pickup || dropoff) {
      const t = setTimeout(() => {
        fitAll(false);
        hasFitted.current = true;
      }, 600);
      return () => clearTimeout(t);
    }
  }, [activeOrigin, activeDestination, pickup, dropoff, fitAll]);

  const cycleFocus = () => {
    const order: FocusPoint[] = [
      "all",
      "pickup",
      "dropoff",

      // "driver"
    ];
    const next = order[(order.indexOf(focusPoint) + 1) % order.length];
    setFocusPoint(next);
    focusOn(next);
  };

  const focusIcon = useMemo<keyof typeof Feather.glyphMap>(() => {
    switch (focusPoint) {
      case "driver":
        return "navigation";
      case "pickup":
        return "map-pin";
      case "dropoff":
        return "flag";
      default:
        return "maximize-2";
    }
  }, [focusPoint]);

  if (!initialRegion) {
    return (
      <View
        style={[
          StyleSheet.absoluteFill,
          { alignItems: "center", justifyContent: "center" },
          style,
        ]}
        className="bg-background-primary">
        <View className="flex-row items-center gap-x-3">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-foreground text-sm font-medium">
            Preparing route…
          </Text>
        </View>
      </View>
    );
  }

  // Render our own smoothed puck for both personas. The native blue dot
  // (`showsUserLocation`) re-renders every raw OS fix and visibly jumps; the
  // custom DriverMarker glides via AnimatedRegion and tracks the clamped coord.
  const showCustomDriver = !!stableDriver;

  return (
    <View style={[{ flex: 1 }, style]}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass
        loadingEnabled
        showsPointsOfInterests={!hideLabels}
        customMapStyle={hideLabels ? HIDE_MAP_LABELS_STYLE : undefined}
        userInterfaceStyle={colors.background === "#ffffff" ? "light" : "dark"}
        onMapReady={() => fitAll(false)}
        mapPadding={{
          top: 100,
          // bottom: bottomPadding + 60,
          bottom: 0,
          left: 12,
          right: 12,
        }}>
        {pickup ? (
          <PickupMarker
            coordinate={pickup}
            label="V (Restaurant)"
            logoUrl={pickupLogoUrl}
          />
        ) : null}
        {dropoff ? (
          <DropoffMarker coordinate={dropoff} label="Customer (Home)" />
        ) : null}
        {showCustomDriver ? (
          <DriverMarker
            coordinate={stableDriver!}
            heading={heading}
            active={active}
          />
        ) : null}

        {/* Faded context leg: pickup → dropoff */}
        {showContext ? (
          <MapRoutePolyline
            origin={pickup}
            destination={dropoff}
            variant="context"
            enabled={active}
            staleTime={30 * 60 * 1000}
          />
        ) : null}

        {/* Active leg: live driver → active destination.
            `leadCoordinate` stitches the line onto the puck so it always
            connects, despite the Routes API snapping the origin to a road. */}
        {activeOrigin && activeDestination ? (
          <MapRoutePolyline
            origin={activeOrigin}
            destination={activeDestination}
            variant="active"
            enabled={active}
            leadCoordinate={stableDriver}
            endConnector={activeDestination}
          />
        ) : null}
      </MapView>

      {/* Floating focus-cycle control (bottom-right, above the sheet) */}
      <TouchableOpacity
        onPress={cycleFocus}
        accessibilityLabel="Cycle map focus"
        style={[
          {
            position: "absolute",
            right: 16,
            bottom: 80,
            backgroundColor: colors.foreground,
            padding: 16,
            borderRadius: 18,
          },
          shadows.lg,
        ]}>
        <Feather name={focusIcon} size={18} color={colors.background} />
      </TouchableOpacity>

      {children}
    </View>
  );
};

export default PremiumMapSection;
