import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useResolveClassNames } from 'uniwind';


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

export const formatTime = (date?: string): string => {
  if (!date) return "0 min";

  const deliveryTime = new Date(date);
  if (isNaN(deliveryTime.getTime())) return "0 min"; // invalid date guard

  const now = new Date();
  const diffInMinutes = Math.ceil(
    (deliveryTime.getTime() - now.getTime()) / (1000 * 60)
  );

  if (diffInMinutes <= 0) return "0 min";

  // Under 1 hour
  if (diffInMinutes < 60) {
    return `${diffInMinutes} min${diffInMinutes === 1 ? "" : "s"}`;
  }

  // Under 1 day
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} hr${diffInHours === 1 ? "" : "s"}`;
  }

  // Under 7 days
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} day${diffInDays === 1 ? "" : "s"}`;
  }

  // Beyond 1 week → return short date
  return deliveryTime.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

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
