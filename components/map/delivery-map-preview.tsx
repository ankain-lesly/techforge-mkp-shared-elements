import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { LocationCoords } from "@/@package/shared/types";
import React, { useState } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import MapView, {
  PROVIDER_GOOGLE,
  Polyline,
  type Region,
} from "react-native-maps";
import { DriverMarker, DropoffMarker, PickupMarker } from "./markers";

interface DeliveryMapPreviewProps {
  driver?: LocationCoords | null;
  pickup?: LocationCoords | null;
  dropoff?: LocationCoords | null;
  pickupLogoUrl?: string | null;
  mode?: "pickup" | "dropoff";
  active?: boolean;
  style?: StyleProp<ViewStyle>;
}

const DEFAULT_DELTA = 0.02;

// Fallback region (centred on Douala) used when no coords are available.
const FALLBACK_REGION: Region = {
  latitude: 4.0511,
  longitude: 9.7679,
  latitudeDelta: DEFAULT_DELTA,
  longitudeDelta: DEFAULT_DELTA,
};

// Same region-fitting math as premium-map-section (copied locally to keep this
// preview self-contained — no shared internals exported).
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
 * DeliveryMapPreview — cheap, static, non-interactive map preview.
 *
 * Shows pickup/dropoff/driver markers (and a faint straight leg) with all
 * gestures disabled. No Routes API, no GPS smoothing, no focus controls — it is
 * meant to live inside a tappable container that opens full navigation.
 */
export const DeliveryMapPreview: React.FC<DeliveryMapPreviewProps> = ({
  driver,
  pickup,
  dropoff,
  pickupLogoUrl,
  mode = "pickup",
  active = false,
  style,
}) => {
  const { colors } = useThemeColor();

  const activeDestination = mode === "pickup" ? pickup : dropoff;

  // Derive a region once from whatever coords exist — preview never re-fits.
  const [initialRegion] = useState<Region>(
    () =>
      regionFrom(
        [driver, pickup, dropoff].filter((c): c is LocationCoords => !!c),
      ) ?? FALLBACK_REGION,
  );

  return (
    <View style={[{ flex: 1 }, style]}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
        initialRegion={initialRegion}
        // scrollEnabled={false}
        // zoomEnabled={false}
        // rotateEnabled={false}
        // pitchEnabled={false}
        toolbarEnabled={false}
        showsUserLocation={!driver}
        showsMyLocationButton={false}
        userInterfaceStyle={colors.background === "#ffffff" ? "light" : "dark"}>
        {pickup ? (
          <PickupMarker
            coordinate={pickup}
            label="Pickup"
            logoUrl={pickupLogoUrl}
          />
        ) : null}
        {dropoff ? (
          <DropoffMarker coordinate={dropoff} label="Drop-off" />
        ) : null}
        {driver ? <DriverMarker coordinate={driver} active={active} /> : null}

        {/* Plain straight leg (no Routes API) driver → active destination. */}
        {driver && activeDestination ? (
          <Polyline
            coordinates={[driver, activeDestination]}
            strokeColor={colors.primary}
            strokeWidth={3}
            lineDashPattern={[6, 6]}
          />
        ) : null}
      </MapView>
    </View>
  );
};

export default DeliveryMapPreview;
