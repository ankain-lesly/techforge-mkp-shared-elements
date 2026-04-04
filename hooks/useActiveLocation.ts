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
    watch: false,

    // When mode is gps: check if location services are enabled first; if disabled, do not request permission
    onlyFetchIfServicesEnabled: true,
    // ...settings,
  });

  const [gpsLabel, setGpsLabel] = useState<string | undefined>(gps?.label);

  useEffect(() => {
    const coords = toCoords(gpsLocation);
    if (!coords) return;

    // Always keep GPS coords fresh in the store; manual mode just overrides "active".
    setGpsLocation(coords, gpsLabel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gpsLocation?.latitude, gpsLocation?.longitude, gpsLabel, setGpsLocation]);

  useEffect(() => {
    const coords = toCoords(gpsLocation);
    if (!coords) return;

    let cancelled = false;
    reverseGeocodeToLabel(coords).then((label) => {
      if (cancelled) return;
      if (!label) return;
      setGpsLabel(label);
      setGpsLocation(coords, label);
    });

    return () => {
      cancelled = true;
    };
  }, [gpsLocation, setGpsLocation]);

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
        label: gpsLabel ?? gps.label,
        mode: "gps" as const,
      };
    }
    return { coords: undefined, label: undefined, mode: mode as LocationMode };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    mode,
    manual?.coords?.latitude,
    manual?.coords?.longitude,
    manual?.label,
    gps?.coords?.latitude,
    gps?.coords?.longitude,
    gpsLabel,
  ]);

  return {
    ...active,
    gpsStatus,
    gpsError,
  };
}

type LocationMode = "gps" | "manual";
