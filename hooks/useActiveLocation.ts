import { reverseGeocodeToLabel } from "@/@package/shared/lib/location/reverse-geocode";
import type { LocationCoords } from "@/@package/shared/types";
import { useEffect, useMemo, useState } from "react";

import { useLocation } from "@/@package/shared/hooks/useUserLocation";
import { useLocationStore } from "../stores/location-store";

function toCoords(loc?: LocationCoords) {
  if (!loc) return undefined;
  const latitude =
    typeof loc.latitude === "string" ? Number(loc.latitude) : loc.latitude;
  const longitude =
    typeof loc.longitude === "string" ? Number(loc.longitude) : loc.longitude;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude))
    return undefined;
  return { latitude, longitude };
}

interface ActiveSettings {
  onlyFetchIfServicesEnabled?: boolean;
  watch?: boolean;
}
export function useActiveLocation(settings?: ActiveSettings) {
  const mode = useLocationStore((s) => s.mode);
  const manual = useLocationStore((s) => s.manual);
  const gps = useLocationStore((s) => s.gps);
  const setGpsLocation = useLocationStore((s) => s.setGpsLocation);

  const {
    location: gpsLocation,
    status: gpsStatus,
    error: gpsError,
  } = useLocation({
    autoRefreshOnMount: true,
    watch: settings?.watch ?? false,

    // When mode is gps: check if location services are enabled first; if disabled, do not request permission
    onlyFetchIfServicesEnabled: settings?.onlyFetchIfServicesEnabled ?? true,
  });

  // 1. Sync hardware location to store
  useEffect(() => {
    const coords = toCoords(gpsLocation);
    if (!coords) return;

    // Only update store if we don't have coords yet, 
    // or if the hardware reports a change while we have no label,
    // or if the label already exists (preserving it).
    setGpsLocation(coords, gps?.label);
    
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gpsLocation?.latitude, gpsLocation?.longitude, setGpsLocation]);

  // 2. Perform reverse geocoding if label is missing
  useEffect(() => {
    const coords = toCoords(gpsLocation);
    if (!coords) return;

    // If we already have a label in the store for the current mode, don't re-fetch
    if (mode === "gps" && gps?.label) return;
    if (mode === "manual" && manual?.label) return;

    let cancelled = false;
    reverseGeocodeToLabel(coords).then((label) => {
      if (cancelled || !label) return;
      setGpsLocation(coords, label);
    });

    return () => {
      cancelled = true;
    };
  }, [mode, manual?.label, gpsLocation, setGpsLocation, gps?.label]);

  const active = useMemo(() => {
    if (mode === "manual" && manual?.coords) {
      return {
        coords: manual.coords,
        label: manual.label,
        mode: "manual" as const,
      };
    }
    if (gps?.coords) {
      return {
        coords: gps.coords,
        label: gps.label,
        mode: "gps" as const,
      };
    }
    return { coords: undefined, label: undefined, mode: mode as LocationMode };
  }, [
    mode,
    manual?.coords?.latitude,
    manual?.coords?.longitude,
    manual?.label,
    gps?.coords?.latitude,
    gps?.coords?.longitude,
    gps?.label,
  ]);

  return {
    ...active,
    gpsStatus,
    gpsError,
  };
}

type LocationMode = "gps" | "manual";
