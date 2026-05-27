import { clsx, type ClassValue } from "clsx";
import {
  differenceInHours,
  differenceInMinutes,
  format,
  isThisWeek,
  isToday,
  isTomorrow,
  isYesterday,
} from "date-fns";
import { Linking } from "react-native";
import { twMerge } from "tailwind-merge";
import { ThemeColorsMap } from "../constants/colors";
import { useThemeColor } from "../hooks/useThemeColor";
import { LocationCoords } from "../types";
import {
  Address,
  Category,
  Coupon,
  Delivery,
  Order,
  Vendor,
} from "../types/schema";
import { getBoxShadowStyle } from "./styles.util";

/**
 *
 * Development Only Testing LOGs
 */
global.log = (...data: unknown[]) => {
  log(data);
};

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 *
 * @param number number XAF
 * @returns string 2,000
 */
export const a_thousandth = (value: number | string, toFixed?: boolean) => {
  if (!value && typeof value !== "number") return "--";

  if (typeof value === "string") return parseValue(Number(value));

  return parseValue(value);

  function parseValue(value: number) {
    return value
      .toFixed(toFixed ? 2 : 0)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
};

export interface FormatDateOptions {
  time?: boolean;
  year?: boolean;
}

/**
 * Format a date
 * @param date
 * @param options
 * @returns
 */
export const formatDate = (
  date: string | Date,
  options: FormatDateOptions = {
    time: true,
    year: true,
  },
) => {
  try {
    if (!date) return "";
    const parsedDate = typeof date === "string" ? new Date(date) : date;

    if (isNaN(parsedDate.getTime())) throw new Error("Invalid date");

    // const now = new Date();
    // const diffInMs = parsedDate.getTime() - now.getTime();

    // // Future date handling
    // if (diffInMs > 0) {
    //   const minsUntil = differenceInMinutes(parsedDate, now);
    //   const hrsUntil = differenceInHours(parsedDate, now);
    //   if (minsUntil < 1) return "In a moment";
    //   if (minsUntil < 60) return `In ${minsUntil} mins`;
    //   if (hrsUntil === 1) return "In 1 hr";
    //   if (hrsUntil < 24) return `In ${hrsUntil} hrs`;
    //   if (isTomorrow(parsedDate)) return `Tomr ${format(parsedDate, "hh:mm a")}`;
    // }

    // const minsAgo = differenceInMinutes(now, parsedDate);
    // const hrsAgo = differenceInHours(now, parsedDate);

    const now = new Date();
    const isFuture = parsedDate.getTime() > now.getTime();
    const minsDiff = Math.abs(differenceInMinutes(now, parsedDate));
    const hrsDiff = Math.abs(differenceInHours(now, parsedDate));

    // 1️⃣ RECENT / UPCOMING (Under 5 hours)
    if (hrsDiff < 5) {
      if (minsDiff < 1) return isFuture ? "In a moment" : "Just now";
      if (minsDiff < 60)
        return isFuture ? `In ${minsDiff} mins` : `${minsDiff} mins ago`;
      if (hrsDiff === 1) return isFuture ? `In 1 hr` : `1 hr ago`;
      return isFuture ? `In ${hrsDiff} hrs` : `${hrsDiff} hrs ago`;
    }

    // 2️⃣ TODAY
    if (isToday(parsedDate)) {
      return `Today ${format(parsedDate, "hh:mm a")}`;
    }

    // 3️⃣ TOMORROW
    if (isTomorrow(parsedDate)) {
      return `Tomr ${format(parsedDate, "hh:mm a")}`;
    }

    // 4️⃣ YESTERDAY
    if (isYesterday(parsedDate)) {
      return `Yest ${format(parsedDate, "hh:mm a")}`;
    }

    // 5️⃣ THIS WEEK — Short weekday label
    if (isThisWeek(parsedDate)) {
      return format(parsedDate, "EEE hh:mm a"); // “Mon 04:20 PM”
    }

    // 6️⃣ OLDER — Clean and concise
    return format(
      parsedDate,
      options?.time
        ? "MMM dd, hh:mm a"
        : `MMM dd${options.year ? ", yyyy" : ""}`,
    ); // “Jan 12, 04:10 PM”
  } catch (err) {
    console.error("Error formatting date:", err);
    return "";
  }
};

/**
 * Formats time to 12-hour format with AM/PM (e.g., "10:30 AM")
 * @param date
 * @returns
 */
export const formatTime = (date: string | Date) => {
  try {
    const parsedDate = typeof date === "string" ? new Date(date) : date;

    if (isNaN(parsedDate.getTime())) throw new Error("Invalid date");

    // 5️⃣ OLDER — Clean and concise
    return parsedDate.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch (err) {
    console.error("Error formatting date:", err);
    return "";
  }
};
/** Format relative time ago
 * @param dateString - The date string to format
 * @returns The formatted time string (e.g. "10:30 AM")
 */
export function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime()) || Number.isNaN(date.valueOf())) return "";
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  // return date.toLocaleDateString("en-US", {
  //   month: "short",
  //   day: "numeric",
  // });

  return formatDate(date, { time: false, year: false });
}

/** Format delivery date for UI
 * @param iso - The ISO string to format
 * @returns The formatted date string (e.g. "Feb 26, 2026")
 */
export function formatDeliveryDate(iso: string): string {
  return formatDate(iso, { time: false });
}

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
  type: "commission" | "addition" = "commission",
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
  if (!__DEV__) return;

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
            2,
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
  const { colors } = useThemeColor();

  return getBottomSheetStyles(colors);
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
export const getBottomSheetStyles = (colors: ThemeColorsMap) => {
  // const colors = themeColors[theme];

  return {
    backgroundStyle: {
      backgroundColor: colors.background,
      ...getBoxShadowStyle(5),
    },
    handleStyle: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 10,
      borderTopRightRadius: 10,
      // You can add padding to the handle area if needed.
      paddingTop: 10,
      paddingBottom: 10,
    },
    handleIndicatorStyle: {
      backgroundColor: colors.foregroundMuted,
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
export function toQueryParams(params?: object) {
  if (!params) return "";

  const queryParams = new URLSearchParams();

  // Iterate over the object's entries
  for (const [key, value] of Object.entries(params)) {
    // Check if the value is not undefined or null
    if (!value) continue;
    // if (value !== undefined && value !== null) {
    // If the value is an array, append each item
    if (Array.isArray(value)) {
      value.forEach((item) => item && queryParams.append(key, item));
    } else if (typeof value === "object") {
      for (const operator in value) {
        queryParams.append(
          `${key}[${operator}]`,
          String(value[operator as keyof typeof value]),
        );
      }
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
    (d) => d.day === today,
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
  avgSpeedKmh: number = 40,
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

export function formatDistance(km: number | undefined) {
  if (km === undefined || km === null) return;
  return typeof km === "number" ? `${km.toFixed(2)} km` : String(km);
}

type TravelMode = "walk" | "bike" | "car";

export function estimateTravelTime(
  distanceInKm?: number,
  mode: TravelMode = "walk",
) {
  if (!distanceInKm) return;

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

export function getDistanceInMeters(a: LocationCoords, b: LocationCoords) {
  const toRad = (x: number) => (x * Math.PI) / 180;

  const lat1 = a.latitude;
  const lon1 = a.longitude;
  const lat2 = b.latitude;
  const lon2 = b.longitude;

  const R = 6371000; // metres
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const radLat1 = toRad(lat1);
  const radLat2 = toRad(lat2);

  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const aVal =
    sinLat * sinLat + sinLon * sinLon * Math.cos(radLat1) * Math.cos(radLat2);
  const c = 2 * Math.atan2(Math.sqrt(aVal), Math.sqrt(1 - aVal));

  return R * c;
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

/**
 * React Native file descriptor — use this shape when appending "files" to FormData on mobile.
 * FormData.append(key, { uri, name, type }) is required; File/Blob are not available in RN.
 */
export interface RNFileDescriptor {
  uri: string;
  name?: string;
  type?: string;
}

function isRNFileDescriptor(value: unknown): value is RNFileDescriptor {
  return (
    typeof value === "object" &&
    value !== null &&
    "uri" in value &&
    typeof (value as RNFileDescriptor).uri === "string"
  );
}

/**
 * Build FormData from a plain object. Mobile-friendly: accepts RN file descriptors
 * { uri, name?, type? } and arrays of them (no File/FileList). Use for multipart uploads.
 */
export function convertObjectToFormData(
  data: Record<string, any>,
  options?: { maxFiles?: number },
): FormData {
  const formData = new FormData();
  const maxFiles = options?.maxFiles ?? 3;

  for (const key in data) {
    if (!Object.prototype.hasOwnProperty.call(data, key)) continue;
    const value = data[key];

    if (value == null) continue;

    if (Array.isArray(value)) {
      const limit = key.toLowerCase().includes("image")
        ? maxFiles
        : value.length;
      for (let i = 0; i < Math.min(value.length, limit); i++) {
        const item = value[i];
        if (isRNFileDescriptor(item)) {
          formData.append(key, {
            uri: item.uri,
            name: item.name ?? `file_${i}.jpg`,
            type: item.type ?? "image/jpeg",
          } as unknown as File);
        } else if (item != null) {
          formData.append(key, String(item));
        }
      }
    } else if (isRNFileDescriptor(value)) {
      formData.append(key, {
        uri: value.uri,
        name: value.name ?? "file.jpg",
        type: value.type ?? "image/jpeg",
      } as unknown as File);
    } else if (typeof value === "object") {
      formData.append(key, JSON.stringify(value));
    } else if (typeof value === "boolean") {
      formData.append(key, value ? "true" : "false");
    } else {
      formData.append(key, String(value));
    }
  }

  return formData;
}

/**
 * Pads a number with a 0 if it is less than 10.
 * @param value - The number to pad.
 * @returns The padded number.
 */
export const pad0 = (value: number) => (value > 9 ? `${value}` : `0${value}`);

// Format Full Address
export function formatFullAddress(address?: Partial<Address>): string {
  if (!address) return "No address found";

  const parts = [
    address.town,
    address.street,
    address.city,
    address.state,
    address.country,
    address.postalCode,
  ];

  // Filter out empty/undefined parts and join with commas
  return parts.filter(Boolean).join(", ");
}

/**
 * Deeply compares two objects for equality.
 * @param a - The first object to compare.
 * @param b - The second object to compare.
 * @returns True if the objects are equal, false otherwise.
 */
export function isEqual(a: any, b: any): boolean {
  // Same reference or primitive equality
  if (a === b) return true;

  // If either is null or not an object → not equal
  if (
    a === null ||
    b === null ||
    typeof a !== "object" ||
    typeof b !== "object"
  ) {
    return false;
  }

  // Handle arrays
  if (Array.isArray(a) !== Array.isArray(b)) return false;

  // Compare object keys
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);

  if (keysA.length !== keysB.length) return false;

  for (const key of keysA) {
    if (!keysB.includes(key)) return false;

    if (!isEqual(a[key], b[key])) return false;
  }

  return true;
}

// BUILD FILTERS

export interface OptionsProps<T = string> {
  label: string;
  value: T;
}

export const ALL_VALUE = "__all__";

export function buildLabel(
  label: string,
  count: number = 0,
  showCount = false,
): string {
  if (!label) return "N/A";
  const l = label
    ?.split("_")
    ?.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    ?.join(" ");

  return !showCount ? l : count > 0 ? `${l} (${count})` : l;
}
/** Build dropdown options with counts; show all options (including count 0). Total = "All X (N)". */
export function buildOptions<T extends string>({
  allLabel,
  options = [],
  stats,
  showAllLabel,
  showCount = true,
}: {
  allLabel?: string;
  options?: OptionsProps<T>[];
  stats?: Record<string, number>;
  showAllLabel?: boolean;
  showCount?: boolean;
}): { label: string; value: T | typeof ALL_VALUE }[] {
  const optionList = [];
  const total =
    stats != null ? Object.values(stats).reduce((sum, v) => sum + v, 0) : 0;

  if (showAllLabel && allLabel)
    optionList.push({
      label: buildLabel(allLabel, total, showCount),
      value: ALL_VALUE as T | typeof ALL_VALUE,
    });

  if (options.length === 0 && stats) {
    for (const [key, value] of Object.entries(stats)) {
      optionList.push({
        label: buildLabel(key, value, showCount),
        value: key as T | typeof ALL_VALUE,
        count: value,
      });
    }
  } else {
    for (const option of options) {
      const count = stats?.[option.value] ?? 0;
      const label = buildLabel(option.label, count, showCount);

      optionList.push({
        ...option,
        label,
        count,
      });
    }
  }

  return optionList;
}

export const hasObjectData = (inputContext: any): boolean => {
  if (!inputContext) return false;

  // Check if any value is truthy (not null, undefined, or empty array)
  return Object.values(inputContext).some((value) =>
    Array.isArray(value) ? value.length > 0 : !!value,
  );
};

export function fillNumbers(num: number, size: number) {
  let s = num.toString();
  while (s.length < size) s = "0" + s;
  return s;
}

export function padNumber(num: number) {
  return num > 9 ? num : "0" + num;
}

// ===========================================
// ORDER UTILITIES
// ===========================================

interface CouponUsageExtend {
  coupon: Pick<Coupon, "fundedBy" | "creatorId">;
}

type ExtendOrder = Pick<
  Order,
  "subtotal" | "discount" | "pctcut" | "vendorId"
> & { couponUsages?: CouponUsageExtend[] };
type ExtendDelivery = Pick<
  Delivery,
  "deliveryFee" | "discount" | "driverId" | "vendorId" | "pctcut"
> & { couponUsages?: CouponUsageExtend[] };

export function calculateDeliveryTotal(delivery: ExtendDelivery) {
  return Number(delivery.deliveryFee) - Number(delivery.discount);
}
export function calculateOrderTotal(
  order: ExtendOrder,
  delivery?: ExtendDelivery,
) {
  const orderPay = Number(order.subtotal) - Number(order.discount);

  const deliveryPay = delivery
    ? Number(delivery.deliveryFee) - Number(delivery.discount)
    : 0;

  return orderPay + deliveryPay;
}

export function calculateDeliverySummary(delivery?: ExtendDelivery) {
  if (!delivery) return null;

  const coupon = delivery?.couponUsages?.[0]?.coupon;

  const deliveryFee = Number(delivery.deliveryFee);
  const discount = Number(delivery.discount);

  const { commission } = calculatePercentageSplit(
    deliveryFee,
    Number(delivery.pctcut),
  );

  let driverEarnings = deliveryFee - commission;

  if (coupon?.fundedBy === "driver" && coupon.creatorId === delivery.driverId) {
    driverEarnings -= discount;
  } else if (
    coupon?.fundedBy === "vendor" &&
    coupon.creatorId === delivery.vendorId
  ) {
    driverEarnings -= discount;
  }

  return {
    deliveryFee,
    discount,
    commission,
    driverEarnings,
    total: deliveryFee - discount,
  };
}

export function calculateOrderSummary(order: ExtendOrder) {
  const fundedBy = order?.couponUsages?.[0]?.coupon.fundedBy;

  const subtotal = Number(order.subtotal);
  const discount = Number(order.discount);

  const { commission } = calculatePercentageSplit(
    subtotal,
    Number(order.pctcut),
  );

  let vendorEarnings = subtotal - commission;

  if (fundedBy === "vendor") {
    vendorEarnings -= discount;
  }

  return {
    subtotal,
    discount,
    commission,
    vendorEarnings,
    total: subtotal - discount,
  };
}

export const getOrderSummary = (order: Order) => {
  const orderAmt = calculateOrderSummary(order);
  const deliveryAmt = calculateDeliverySummary(order.delivery);

  return {
    subtotal: orderAmt.subtotal,
    discount: orderAmt.discount,
    deliveryFee: Number(deliveryAmt?.deliveryFee || 0),
    deliveryDiscount: Number(deliveryAmt?.discount || 0),
    total: orderAmt.total + Number(deliveryAmt?.total || 0),
    _discount: (orderAmt.discount || 0) + (deliveryAmt?.discount || 0),
  };
};

// Helper to open external links/calls on mobile
export const openPhoneNumber = (number?: string) => {
  if (!number) return;
  const url = `tel:${number}`;
  Linking.openURL(url).catch(() => {});
};

// Greetings
// 1. Updated Greeting with "Good day"
export function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour >= 12 && hour < 14) return "Good day"; // Mid-day window
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
