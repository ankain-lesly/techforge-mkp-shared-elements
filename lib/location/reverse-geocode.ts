import * as Location from "expo-location";

export interface AddressComponents {
  street?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  town?: string;
  formattedAddress?: string;
}

/**
 * Shared utility for reverse geocoding coordinates to address components.
 * Extracted from useActiveLocation and other implementations for reuse.
 */
export async function reverseGeocodeToComponents(
  latitude: number,
  longitude: number,
): Promise<AddressComponents | undefined> {
  try {
    const results = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });

    if (results.length === 0) {
      return undefined;
    }

    const addr = results[0];
    log({ addr });
    return {
      street: addr.name
        ? `${addr.name}${addr.street ? ` - ${addr.street}` : ""}`
        : addr.street || "",
      city: addr.city || addr.subregion || "",
      state: addr.region || "",
      country: addr.country || "",
      postalCode: addr.postalCode || "0000",
      town: addr.district || "",
      formattedAddress: addr.formattedAddress || "",
    };
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    return undefined;
  }
}

/**
 * Reverse geocode to a simple label string (for display purposes).
 * Extracted from useActiveLocation hook.
 * Uses raw Location API for better label formatting.
 */
export async function reverseGeocodeToLabel(coords: {
  latitude: number;
  longitude: number;
}): Promise<string | undefined> {
  try {
    const results = await reverseGeocodeToComponents(
      coords.latitude,
      coords.longitude,
    );

    log("reverseGeocodeToLabel: results", results);
    const parts = [
      results?.street,
      results?.town,
      results?.city,
      results?.state,
      results?.country,
    ].filter(Boolean);
    return parts.slice(0, 3).join(", ");
  } catch {
    return undefined;
  }
}
