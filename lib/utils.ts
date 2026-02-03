import { clsx, type ClassValue } from "clsx";
import {
  differenceInHours,
  differenceInMinutes,
  format,
  isThisWeek,
  isToday,
  isYesterday,
} from "date-fns";
import { twMerge } from "tailwind-merge";
import { useResolveClassNames } from "uniwind";
import { Category, Vendor } from "../types/schema";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 *
 * @param number number XAF
 * @returns string 0,000
 */
export const a_thousandth = (value: number | string, toFixed?: boolean) => {
  if (!value && typeof value !== "number") return "--";

  if (typeof value === "string") return parseValue(parseInt(value));

  return parseValue(value);

  function parseValue(value: number) {
    return value
      .toFixed(toFixed ? 2 : 0)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
};

export const formatDate = (date: string | Date) => {
  try {
    const parsedDate = typeof date === "string" ? new Date(date) : date;

    if (isNaN(parsedDate.getTime())) throw new Error("Invalid date");

    const now = new Date();
    const minsAgo = differenceInMinutes(now, parsedDate);
    const hrsAgo = differenceInHours(now, parsedDate);

    // 1️⃣ TIME AGO (Under 5 hours)
    if (hrsAgo < 5) {
      if (minsAgo < 1) return "Just now";
      if (minsAgo < 60) return `${minsAgo} mins ago`;
      if (hrsAgo === 1) return `1 hr ago`;
      return `${hrsAgo} hrs ago`;
    }

    // 2️⃣ TODAY
    if (isToday(parsedDate)) {
      return `Today ${format(parsedDate, "hh:mm a")}`;
    }

    // 3️⃣ YESTERDAY
    if (isYesterday(parsedDate)) {
      return `Yest ${format(parsedDate, "hh:mm a")}`;
    }

    // 4️⃣ THIS WEEK — Short weekday label
    if (isThisWeek(parsedDate)) {
      return format(parsedDate, "EEE hh:mm a"); // “Mon 04:20 PM”
    }

    // 5️⃣ OLDER — Clean and concise
    return format(parsedDate, "MMM dd, hh:mm a"); // “Jan 12, 04:10 PM”
  } catch (err) {
    console.error("Error formatting date:", err);
    return "";
  }
};

// Get time ago
export const getTimeAgo = (date: string) => {
  const timestamp = new Date(date);
  const now = new Date();
  const diff = now.getTime() - timestamp.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

/**
 * Calculate percentage split (commission or addition)
 * @param baseAmount - Base amount to calculate from
 * @param percentage - Percentage to apply
 * @param type - "commission" (subtract) or "addition" (add)
 * @returns Object with commission, balance, and metadata
 */
export function calculatePercentageSplit(
  baseAmount: number,
  percentage: number,
  type: "commission" | "addition" = "commission"
): {
  commission: number;
  balance: number;
  _rawCommission: number;
  _remainder: number;
  _direction: "neutral";
} {
  const rate = percentage / 100;
  const rawCommission = baseAmount * rate;

  const commission = Math.round(rawCommission);
  const balance = baseAmount - commission;
  const addition = commission + baseAmount;

  const _remainder = +(rawCommission - commission).toFixed(2);

  return {
    commission,
    balance: type === "commission" ? balance : addition,
    _rawCommission: +rawCommission.toFixed(2),
    _remainder,
    _direction: "neutral",
  };
}

// Improved Pretty Console Log for Debug/Tests
export function log(...data: unknown[]) {
  const prettyData = data
    .map((d) => {
      if (d === null || d === undefined) return String(d); // Handle null/undefined explicitly
      if (typeof d === "object" || typeof d === "bigint") {
        try {
          // Handle circular refs: replace with '[Circular]' or skip
          return JSON.stringify(
            d,
            (key, value) =>
              value === "[Circular Reference]" ? "[Circular]" : value,
            2
          );
        } catch (e: any) {
          return `[Error stringifying: ${e.message}]`;
        }
      }
      return String(d); // Coerce primitives to string for consistency
    })
    .join("\n"); // Join with \n to avoid console.log spaces

  if (prettyData) {
    console.log(prettyData); // Single call, no extra newlines
  }
}

// Calculate the center and span to include all points
export function calculateGeoCenter(points: any[]): any {
  const latitudes = points.map((p) => p.latitude);
  const longitudes = points.map((p) => p.longitude);

  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);

  const centerLat = (minLat + maxLat) / 2;
  const centerLng = (minLng + maxLng) / 2;

  // Add some padding
  const latDelta = (maxLat - minLat) * 1.5 + 0.02;
  const lngDelta = (maxLng - minLng) * 1.5 + 0.02;

  return {
    latitude: centerLat,
    longitude: centerLng,
    latitudeDelta: Math.max(0.01, latDelta),
    longitudeDelta: Math.max(0.01, lngDelta),
  };
}

export const useBottomSheetStyles = () => {
  const resolve = useResolveClassNames("bg-light border-muted text-dark");

  return getBottomSheetStyles({
    light: resolve.backgroundColor as any,
    dark: resolve.color as any,
    muted: resolve.borderColor as any,
  });
};

/**
 * A helper function to get `gorhom/bottom-sheet` styles for a given theme.
 * @param colors: {
 * light: string;
 * dark: string;
 * muted: string;
 * }
 * @returns {{
 * backgroundStyle: import('react-native').ViewStyle,
 * handleStyle: import('react-native').ViewStyle,
 * handleIndicatorStyle: import('react-native').ViewStyle,
 * }} The style objects for the bottom sheet.
 */
export const getBottomSheetStyles = (colors: {
  light: string;
  dark: string;
  muted: string;
}) => {
  // const colors = themeColors[theme];

  return {
    backgroundStyle: {
      backgroundColor: colors.light,
      // Add a subtle shadow for a sense of elevation.
      // The shadow properties are for iOS.
      shadowColor: colors.dark,
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.1,
      shadowRadius: 5,
      // The elevation property is for Android.
      elevation: 5,
      // You can also add a border at the top if you like.
      // borderTopWidth: 1,
      // borderTopColor: colors.muted,
    },
    handleStyle: {
      backgroundColor: colors.light,
      borderTopLeftRadius: 10,
      borderTopRightRadius: 10,
      // You can add padding to the handle area if needed.
      paddingTop: 10,
      paddingBottom: 10,
    },
    handleIndicatorStyle: {
      backgroundColor: colors.muted,
      // Customize the size of the handle indicator.
      // width: 40,
      // height: 5,
      borderRadius: 2.5,
      // Add margin to space it out from the content.
      // marginVertical: 8,
    },
  };
};

/**
 * Converts a JavaScript object to a URL query string.
 * @param {Object} params - The object to convert.
 * @returns {string} The URL query string.
 */
export function toQueryParams(params: object) {
  const queryParams = new URLSearchParams();

  // Iterate over the object's entries
  for (const [key, value] of Object.entries(params)) {
    // Check if the value is not undefined or null
    if (!value) continue;
    // if (value !== undefined && value !== null) {
    // If the value is an array, append each item
    if (Array.isArray(value)) {
      value.forEach((item) => queryParams.append(key, item));
    } else {
      // Otherwise, append the key-value pair
      queryParams.append(key, value.toString());
    }
    // }
  }

  // Return the query string
  return queryParams.toString();
}

/**
 * Gets a unique list of all main (root) categories from an array of categories.
 * A main category is one that has no parent.
 *
 * @param categories An array of category objects, which can include subcategories.
 * @returns An array of unique main categories.
 */
export function getParentCategories(categories: Category[]): Category[] {
  const mainCategories = new Map<string, Category>();

  categories.forEach((category) => {
    let currentCategory = category;

    // Traverse up the parent chain until you find the root category (parent is null)
    while (currentCategory.parent) {
      currentCategory = currentCategory.parent;
    }

    // Check if the root category is already in our map to avoid duplicates
    if (!mainCategories.has(currentCategory.id)) {
      mainCategories.set(currentCategory.id, currentCategory);
    }
  });

  return Array.from(mainCategories.values());
}

// Generate Random Number
export function randomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Calculate Percentage Discount
export function calcDiscountPercent(price: number, discount: number): string {
  if (price <= 0) return "0";
  const rate = Math.round((discount / price) * 100);
  return rate + "%";
}

export function isVendorOpen(vendor: Vendor): boolean {
  // Priority 1: Vendor global open/closed toggle
  if (!vendor?.isOpen) {
    return false;
  }

  const today = new Date().toLocaleString("en-US", { weekday: "long" });
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // Get today's schedule
  const todayHours = vendor?.settings?.businessHours?.find(
    (d) => d.day === today
  );

  if (!todayHours) {
    return false; // No schedule = closed
  }

  // Parse open/close times
  const [openH, openM] = todayHours.open.split(":").map(Number);
  const [closeH, closeM] = todayHours.close.split(":").map(Number);

  const openMinutes = openH * 60 + openM;
  const closeMinutes = closeH * 60 + closeM;

  // Priority 2: Time window check
  return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
}

/**
 * Returns an approximated travel time between two geo points
 * as a formatted string (sec / min / hrs).
 *
 * @param lat1 Latitude of point 1
 * @param lon1 Longitude of point 1
 * @param lat2 Latitude of point 2
 * @param lon2 Longitude of point 2
 * @param avgSpeedKmh Average speed in km/h (default: 40)
 */
export function estimateTravelTimeLabel(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  avgSpeedKmh: number = 40
): string {
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  // Fast distance approximation (Equirectangular)
  const R = 6371; // km
  const x = toRad(lon2 - lon1) * Math.cos(toRad((lat1 + lat2) / 2));
  const y = toRad(lat2 - lat1);

  const distanceKm = Math.sqrt(x * x + y * y) * R;

  const hours = distanceKm / avgSpeedKmh;
  const minutes = hours * 60;
  const seconds = minutes * 60;

  if (hours >= 1) {
    return `${hours.toFixed(1)} hrs`;
  }

  if (minutes >= 1) {
    return `${Math.round(minutes)} min`;
  }

  return `${Math.round(seconds)} sec`;
}

type TravelMode = "walk" | "bike" | "car";

export function estimateTravelTime(
  distanceInKm: number,
  mode: TravelMode = "walk"
): string {
  const speeds: Record<TravelMode, number> = {
    walk: 5,
    bike: 15,
    car: 30,
  };

  const speedKmPerHour = speeds[mode];
  const timeInHours = distanceInKm / speedKmPerHour;

  const timeInSeconds = timeInHours * 3600;
  const timeInMinutes = timeInSeconds / 60;

  if (timeInSeconds < 60) {
    return ` ~${Math.round(timeInSeconds)} sec `;
  }

  if (timeInMinutes < 60) {
    return ` ~${Math.round(timeInMinutes)} min `;
  }

  return ` ~${timeInHours.toFixed(1)} hr `;
}

/**
 * Ensures a Cloudinary URL uses the HTTPS protocol.
 * @param {string} url - The image URL to verify.
 * @returns {string} - The secure HTTPS URL.
 */
export const getSecureURI = (url?: string) => {
  if (!url || typeof url !== "string") return url;

  // Check if it's a Cloudinary URL and replace http with https
  // if (url.includes("cloudinary")) {
  if (url.includes("http://")) {
    return url.replace("http://", "https://");
  }

  return url;
};
