import { ActionSheetAction } from "@/@package/shared/components/modal/action-sheet-modal";
import { ButtonProps } from "@/@package/shared/components/ui/button";
import {
  Delivery,
  DeliveryLocation,
  DeliveryStatus,
  UserType,
} from "@/@package/shared/types/schema";
import {
  Feather,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import { Alert, Linking, Platform } from "react-native";
import { LocationCoords } from "../types";
import { openPhoneNumber } from "./utils";

// Driver-controlled statuses that drivers can update
export const DRIVER_CONTROLLED_STATUSES: DeliveryStatus[] = [
  "accepted",
  "enroute_to_pickup",
  // "arrived_at_pickup",
  "picked_up",
  "in_transit",
  // "arrived_at_dropoff",
  "delivered",
];

// System-controlled statuses that are managed by the backend
// export const SYSTEM_CONTROLLED_STATUSES: DeliveryStatus[] = [
//   "pending",
//   "confirmed",
//   "assigned",
//   "cancelled",
//   "rejected",
//   "failed",
//   "reassigned",
//   "completed",
//   "returned_to_vendor",
//   "rescheduled",
//   "hold",
// ];

export interface DeliveryStatusConfigProps {
  featherIcon?: keyof typeof Feather.glyphMap;
  ioniconsIcon?: keyof typeof Ionicons.glyphMap;
  materialIcon?: keyof typeof MaterialIcons.glyphMap;
  materialCommunityIcon?: keyof typeof MaterialCommunityIcons.glyphMap;
  color?: string;
  bgColor?: string;
  label: string;
  description: string;
  progress: number;
}

export const DELIVERY_STATUS_CONFIG: Record<
  DeliveryStatus,
  DeliveryStatusConfigProps
> = {
  // === INITIAL STATES ===
  pending: {
    materialIcon: "schedule",
    color: "text-amber-500",
    bgColor: "bg-amber-100",
    label: "Pending",
    description: "Awaiting assignment; driver selection in progress.",
    progress: 0,
  },
  confirmed: {
    materialIcon: "check-circle",
    color: "text-green-500",
    bgColor: "bg-green-100",
    label: "Confirmed",
    description: "Order confirmed; searching for available drivers.",
    progress: 10,
  },
  assigned: {
    materialIcon: "assignment-ind",
    color: "text-purple-500",
    bgColor: "bg-purple-100",
    label: "Assigned",
    description: "Driver assigned; awaiting request acceptance.",
    progress: 20,
  },

  // === DRIVER ACTION STATES ===
  accepted: {
    materialIcon: "check-circle-outline",
    color: "text-emerald-500",
    bgColor: "bg-emerald-100",
    label: "Accepted",
    description: "Request accepted; driver heading to pickup point.",
    progress: 30,
  },
  enroute_to_pickup: {
    featherIcon: "navigation",
    color: "text-blue-500",
    bgColor: "bg-blue-100",
    label: "En Route to Pickup",
    description: "Driver en route; approaching pickup location.",
    progress: 40,
  },
  arrived_at_pickup: {
    materialIcon: "place",
    color: "text-indigo-500",
    bgColor: "bg-indigo-100",
    label: "Arrived at Pickup",
    description: "Driver at pickup; preparing to collect package.",
    progress: 50,
  },
  picked_up: {
    materialIcon: "inventory",
    color: "text-orange-500",
    bgColor: "bg-orange-100",
    label: "Picked Up",
    description: "Package collected; starting transit to destination.",
    progress: 60,
  },
  in_transit: {
    materialIcon: "local-shipping",
    color: "text-cyan-500",
    bgColor: "bg-cyan-100",
    label: "In Transit",
    description: "Package in transit; heading to delivery address.",
    progress: 70,
  },
  arrived_at_dropoff: {
    materialIcon: "home",
    color: "text-teal-500",
    bgColor: "bg-teal-100",
    label: "Arrived at Destination",
    description: "Driver at destination; finalizing package drop-off.",
    progress: 80,
  },
  delivered: {
    materialIcon: "delivery-dining",
    color: "text-green-600",
    bgColor: "bg-green-100",
    label: "Delivered",
    description: "Package delivered; awaiting final confirmation.",
    progress: 90,
  },
  // === COMPLETION STATES ===
  completed: {
    materialIcon: "check-circle-outline",
    color: "text-emerald-600",
    bgColor: "bg-emerald-100",
    label: "Completed",
    description: "Delivery completed; process finished successfully.",
    progress: 100,
  },

  // === EXCEPTION STATES ===
  cancelled: {
    materialIcon: "cancel",
    color: "text-red-500",
    bgColor: "bg-red-100",
    label: "Cancelled",
    description: "Delivery cancelled; operation terminated.",
    progress: 100,
  },
  rejected: {
    materialIcon: "close",
    color: "text-red-500",
    bgColor: "bg-red-100",
    label: "Rejected",
    description: "Request rejected; awaiting reassignment to new driver.",
    progress: 100,
  },
  failed: {
    materialIcon: "error",
    color: "text-red-500",
    bgColor: "bg-red-100",
    label: "Failed",
    description: "Delivery failed; unable to complete the request.",
    progress: 100,
  },
  reassigned: {
    materialIcon: "refresh",
    color: "text-blue-500",
    bgColor: "bg-blue-100",
    label: "Reassigned",
    description: "Request reassigned; new driver taking over.",
    progress: 20,
  },
  returned_to_vendor: {
    materialIcon: "undo",
    color: "text-orange-500",
    bgColor: "bg-orange-100",
    label: "Returned to Vendor",
    description: "Package returned; order processed as return.",
    progress: 100,
  },
  rescheduled: {
    materialIcon: "event",
    color: "text-yellow-500",
    bgColor: "bg-yellow-100",
    label: "Rescheduled",
    description: "Delivery rescheduled; pending new time window.",
    progress: 10,
  },
  hold: {
    materialIcon: "pause-circle",
    color: "text-gray-500",
    bgColor: "bg-gray-100",
    label: "On Hold",
    description: "Delivery on hold; awaiting further instructions.",
    progress: 0,
  },
};

// Delivery flow for standard deliveries
export const DELIVERY_FLOW: DeliveryStatus[] = [
  // "pending",
  "confirmed",
  "assigned",
  "accepted",
  "enroute_to_pickup",
  // "arrived_at_pickup",
  "picked_up",
  "in_transit",
  // "arrived_at_dropoff",
  "delivered",
  "completed",
];

// Exception statuses that can occur from any state
// export const EXCEPTION_STATUSES: DeliveryStatus[] = [
//   "cancelled",
//   "rejected",
//   "failed",
//   "returned_to_vendor",
// ];

// Get next valid status in flow
export function getNextDeliveryStatus(
  currentStatus: DeliveryStatus,
): DeliveryStatus | null {
  const currentIndex = DELIVERY_FLOW.indexOf(currentStatus);
  if (currentIndex === -1 || currentIndex === DELIVERY_FLOW.length - 1) {
    return null;
  }
  return DELIVERY_FLOW[currentIndex + 1];
}

// Check if status is terminal
export function isTerminalDeliveryStatus(status: DeliveryStatus): boolean {
  return [
    "completed",
    "cancelled",
    "rejected",
    "failed",
    "returned_to_vendor",
  ].includes(status);
}

// Get delivery status configuration
export function getDeliveryStatusConfig(status: DeliveryStatus) {
  return DELIVERY_STATUS_CONFIG[status];
}

// Get status progress percentage
export function getDeliveryStatusProgress(
  currentStatus: DeliveryStatus,
): number {
  const config = getDeliveryStatusConfig(currentStatus);
  return config.progress;
}

// Get status color classes for UI
export function getDeliveryStatusColorClasses(status: DeliveryStatus) {
  const config = getDeliveryStatusConfig(status);
  return {
    text: config.color,
    background: config.bgColor,
    icon: config.color,
  };
}

// ====================
// Flow Management Functions
// ====================

// Get delivery flow
export function getDeliveryFlow(): DeliveryStatus[] {
  return DELIVERY_FLOW;
}

// Check if a status is completed in the flow
export function isDeliveryStatusCompleted(
  status: DeliveryStatus,
  currentStatus: DeliveryStatus,
): boolean {
  const flow = getDeliveryFlow();
  const statusIndex = flow.indexOf(status);
  const currentIndex = flow.indexOf(currentStatus);
  return (
    statusIndex <= currentIndex && statusIndex !== -1 && currentIndex !== -1
  );
}

/** Delivery type label for UI */
export function getDeliveryTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    standard: "Standard",
    express: "Express",
    scheduled: "Scheduled",
  };
  return labels[type] ?? type;
}

export type DeliveryContextActionsKeys =
  | "view_details"
  | "call_customer"
  | "call_vendor"
  | "call_driver"
  | "navigate"
  // | "navigate_pickup"
  // | "navigate_dropoff"
  | "accept"
  | "reject"
  | "confirm_pickup"
  | "confirm_delivery"
  | "view_receipt"
  | "find_new_delivery"
  | "report_issue"
  | "cancel"
  | "reopen";
export interface DeliveryContextActions extends ActionSheetAction {
  id: DeliveryContextActionsKeys;
}

// Delivery Actions
export const DeliveryActions = {
  handleCall(delivery: Delivery, user: UserType) {
    let tel;

    switch (user) {
      case "customer":
        tel = delivery.order?.user?.phone;
        break;
      case "vendor":
        tel = delivery.order?.vendor?.phone;
        break;
      case "driver":
        tel = delivery.driver?.phone;
        break;
    }
    if (!tel) return;
    openPhoneNumber(tel);
    // Linking.openURL(`tel:${tel}`);
  },
};

export function getLocations(d: Delivery) {
  const pickup = d.locations?.find((l) => l.type === "pickup");
  const dropoff = d.locations?.find((l) => l.type === "dropoff");
  return { pickup, dropoff };
}

export const openGoogleOrAppleMaps = async (
  destination?: LocationCoords | DeliveryLocation,
  origin?: LocationCoords | DeliveryLocation,
) => {
  if (!destination) return console.warn("Provide a destination");
  const { latitude: destLat, longitude: destLng } = destination;
  const { latitude: originLat, longitude: originLng } = origin || {};

  // Construct Google Maps URL
  let googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=$${destLat},${destLng}&travelmode=driving`;
  if (origin) {
    googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}&travelmode=driving`;
  }

  // Construct Apple Maps URL (iOS only)
  let appleMapsUrl = `http://maps.apple.com/?daddr=${destLat},${destLng}`;
  if (origin) {
    appleMapsUrl = `http://maps.apple.com/?saddr=${originLat},${originLng}&daddr=${destLat},${destLng}`;
  }

  // Try to open Google Maps first
  try {
    const supportedGoogle = await Linking.canOpenURL(googleMapsUrl);
    if (supportedGoogle) {
      console.log("Opening Google Maps:", googleMapsUrl);
      await Linking.openURL(googleMapsUrl);
      return; // Successfully opened Google Maps
    }
  } catch (error) {
    console.error("Error opening Google Maps:", error);
  }

  // If Google Maps failed or isn't installed, try Apple Maps (if on iOS)
  if (Platform.OS === "ios") {
    try {
      const supportedApple = await Linking.canOpenURL(appleMapsUrl);
      if (supportedApple) {
        console.log("Opening Apple Maps:", appleMapsUrl);
        await Linking.openURL(appleMapsUrl);
        return; // Successfully opened Apple Maps
      }
    } catch (error) {
      console.error("Error opening Apple Maps:", error);
    }
  }

  // If neither could be opened
  Alert.alert(
    "No Map App Found",
    "Please install Google Maps or enable Apple Maps to get directions.",
    [{ text: "OK" }],
  );
};

export function getUsername(d: Delivery, type: UserType): string {
  const order = d.order;
  const cName = order
    ? `${order.user?.firstName ?? ""} ${order.user?.lastName ?? ""}`.trim() ||
      "Customer"
    : "Customer";
  const vName = order ? order.vendor?.name?.trim() || "Vendor" : "Vendor";
  return type === "vendor" ? vName : cName;
}
export function getPickupAddress(d: Delivery): string {
  const pickup = d.locations?.find((l) => l.type === "pickup");
  return pickup?.address ?? "Pickup";
}

export function getDropoffAddress(d: Delivery): string {
  const drop = d.locations?.find((l) => l.type === "dropoff");
  return drop?.address ?? "Delivery";
}

// =================================
// CORE DELIVERY UTIlS
// =================================

interface NextAction {
  id: DeliveryContextActionsKeys;
  button: ButtonProps;
}

export function getDeliveryContextActions(
  delivery: Delivery,
  userType: UserType,
  filter: DeliveryContextActionsKeys[] = [],
): DeliveryContextActions[] {
  const actions: DeliveryContextActions[] = [];

  // Universal Actions
  actions.push(
    {
      id: "view_details",
      title: "View Details",
      featherIcon: "file-text",
      systemIcon: "doc.text",
    },
    {
      id: "navigate",
      title: "Open Navigation",
      featherIcon: "navigation",
      systemIcon: "map",
    },
  );

  if (userType === "driver") {
    actions.push(
      {
        id: "call_customer",
        title: "Call Customer",
        featherIcon: "phone",
        systemIcon: "phone",
      },
      {
        id: "call_vendor",
        title: "Call Vendor",
        featherIcon: "phone",
        systemIcon: "phone",
      },
    );
  } else if (userType === "vendor") {
    actions.push({
      id: "call_customer",
      title: "Call Customer",
      featherIcon: "phone",
      systemIcon: "phone",
    });
  } else if (userType === "customer") {
    actions.push(
      {
        id: "call_vendor",
        title: "Call Vendor",
        featherIcon: "phone",
        systemIcon: "phone",
      },
      {
        id: "call_driver",
        title: "Call Driver",
        featherIcon: "phone",
        systemIcon: "phone",
      },
    );
  }

  // Status Based Actions
  if (delivery.status === "assigned") {
    actions.push(
      {
        id: "accept",
        title: "Accept Delivery",
        systemIcon: "checkmark.circle",
        featherIcon: "check-circle",
        isSelected: true,
      },
      // CODE: ---
      {
        id: "reject",
        title: "Reject Delivery",
        systemIcon: "xmark.circle",
        featherIcon: "x-circle",
        isMuted: true,
      },
    );
  } else if (delivery.status === "enroute_to_pickup") {
    actions.push({
      id: "confirm_pickup",
      title: "Confirm Pickup",
      systemIcon: "mappin.and.ellipse",
      featherIcon: "map-pin",
    });
  } else if (delivery.status === "in_transit") {
    actions.push({
      id: "confirm_delivery",
      title: "Confirm Delivery",
      systemIcon: "checkmark.seal",
      featherIcon: "package",
    });
  } else if (delivery.status === "delivered") {
    actions.push({
      id: "view_receipt",
      title: "View Receipt",
      systemIcon: "doc.text",
      featherIcon: "file-text",
      isMuted: true,
    });
  } else if (delivery.status === "cancelled") {
    actions.push({
      id: "reopen",
      title: "Reopen Delivery",
      systemIcon: "arrow.uturn.backward.circle",
      featherIcon: "rotate-ccw",
      isSelected: true,
    });
  }

  if (
    delivery.status !== "cancelled" &&
    delivery.status !== "delivered" &&
    delivery.status !== "completed"
  ) {
    // CODE: ---
    actions.push({
      id: "cancel",
      title: "Cancel Delivery",
      featherIcon: "slash",
      systemIcon: "xmark.circle",
      isMuted: true,
    });
  }

  // Safety Actions
  actions.push({
    id: "report_issue",
    title: "Report Issue",
    featherIcon: "alert-triangle",
    systemIcon: "exclamationmark.triangle",
    isDestructive: true,
  });

  return actions.filter((o) => !filter.includes(o.id));
}

export function getDeliveryNextActionNew(
  status: DeliveryStatus,
): NextAction | NextAction[] {
  switch (status) {
    case "confirmed":
    case "assigned":
      return [
        {
          id: "reject",
          button: {
            variant: "outline",
            text: "Reject",
            className: "px-12",
          },
        },
        {
          id: "accept",
          button: {
            variant: "theme",
            text: "Accept Delivery",
            className: "flex-1",
            rightIcon: "arrow-right",
          },
        },
      ];
    case "arrived_at_pickup":
    case "enroute_to_pickup":
    case "accepted":
      return {
        id: "confirm_pickup",
        button: {
          variant: "theme",
          text: "Next: Pickup & Confirm",
          className: "flex-1",
          rightIcon: "arrow-right",
        },
      };
    case "arrived_at_dropoff":
    case "in_transit":
    case "picked_up":
      return {
        id: "confirm_delivery",
        button: {
          variant: "theme",
          text: "Next: Confirm Delivery",
          className: "flex-1",
          rightIcon: "arrow-right",
        },
      };
    case "delivered":
    case "completed":
      return {
        id: "find_new_delivery",
        button: {
          variant: "theme",
          text: "Find New Delivery",
          className: "flex-1",
          rightIcon: "arrow-right",
        },
      };
    default:
      return [];
  }
}

export const getDeliveryPrimaryAction = (status: DeliveryStatus) => {
  const action = getDeliveryNextActionNew(status);
  return Array.isArray(action) ? action : [action];
};
