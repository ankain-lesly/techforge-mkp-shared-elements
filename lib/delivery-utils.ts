import { DeliveryStatus } from "@/@package/shared/types/schema";
import {
  Feather,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import { Href, router } from "expo-router";
import { showToast } from "./toast-config";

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
  icon:
    | keyof typeof MaterialIcons.glyphMap
    | keyof typeof MaterialCommunityIcons.glyphMap
    | keyof typeof Ionicons.glyphMap
    | keyof typeof Feather.glyphMap;
  iconFamily:
    | "MaterialIcons"
    | "MaterialCommunityIcons"
    | "Ionicons"
    | "Feather";
  color: string;
  bgColor: string;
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
    icon: "schedule",
    iconFamily: "MaterialIcons",
    color: "text-amber-500",
    bgColor: "bg-amber-100",
    label: "Pending",
    description: "Waiting to be assigned to a driver",
    progress: 0,
  },
  confirmed: {
    icon: "check-circle",
    iconFamily: "MaterialIcons",
    color: "text-green-500",
    bgColor: "bg-green-100",
    label: "Confirmed",
    description: "Delivery has been confirmed and is ready",
    progress: 10,
  },
  assigned: {
    icon: "assignment-ind",
    iconFamily: "MaterialIcons",
    color: "text-purple-500",
    bgColor: "bg-purple-100",
    label: "Assigned",
    description: "You were assigned to this delivery",
    progress: 20,
  },

  // === DRIVER ACTION STATES ===
  accepted: {
    icon: "check-circle-outline",
    iconFamily: "MaterialIcons",
    color: "text-emerald-500",
    bgColor: "bg-emerald-100",
    label: "Accepted",
    description: "You accepted this delivery",
    progress: 30,
  },
  enroute_to_pickup: {
    icon: "navigation",
    iconFamily: "Feather",
    color: "text-blue-500",
    bgColor: "bg-blue-100",
    label: "En Route to Pickup",
    description: "You started heading to the pickup location",
    progress: 40,
  },
  arrived_at_pickup: {
    icon: "place",
    iconFamily: "MaterialIcons",
    color: "text-indigo-500",
    bgColor: "bg-indigo-100",
    label: "Arrived at Pickup",
    description: "You arrived at the pickup location",
    progress: 50,
  },
  picked_up: {
    icon: "inventory",
    iconFamily: "MaterialIcons",
    color: "text-orange-500",
    bgColor: "bg-orange-100",
    label: "Picked Up",
    description: "You picked up the package from the vendor",
    progress: 60,
  },
  in_transit: {
    icon: "local-shipping",
    iconFamily: "MaterialIcons",
    color: "text-cyan-500",
    bgColor: "bg-cyan-100",
    label: "In Transit",
    description: "You started delivering the package",
    progress: 70,
  },
  arrived_at_dropoff: {
    icon: "home",
    iconFamily: "MaterialIcons",
    color: "text-teal-500",
    bgColor: "bg-teal-100",
    label: "Arrived at Destination",
    description: "You arrived at the delivery location",
    progress: 80,
  },
  delivered: {
    icon: "delivery-dining",
    iconFamily: "MaterialIcons",
    color: "text-green-600",
    bgColor: "bg-green-100",
    label: "Delivered",
    description: "You delivered the package successfully",
    progress: 90,
  },
  // === COMPLETION STATES ===
  completed: {
    icon: "check-circle-outline",
    iconFamily: "MaterialIcons",
    color: "text-emerald-600",
    bgColor: "bg-emerald-100",
    label: "Completed",
    description: "You completed this delivery",
    progress: 100,
  },

  // === EXCEPTION STATES ===
  cancelled: {
    icon: "cancel",
    iconFamily: "MaterialIcons",
    color: "text-red-500",
    bgColor: "bg-red-100",
    label: "Cancelled",
    description: "You cancelled this delivery",
    progress: 100,
  },
  rejected: {
    icon: "close-circle",
    iconFamily: "MaterialIcons",
    color: "text-red-500",
    bgColor: "bg-red-100",
    label: "Rejected",
    description: "You rejected this delivery",
    progress: 100,
  },
  failed: {
    icon: "error",
    iconFamily: "MaterialIcons",
    color: "text-red-500",
    bgColor: "bg-red-100",
    label: "Failed",
    description: "You were unable to complete the delivery",
    progress: 100,
  },
  reassigned: {
    icon: "refresh",
    iconFamily: "MaterialIcons",
    color: "text-blue-500",
    bgColor: "bg-blue-100",
    label: "Reassigned",
    description: "This delivery was reassigned to another driver",
    progress: 20,
  },
  returned_to_vendor: {
    icon: "undo",
    iconFamily: "MaterialIcons",
    color: "text-orange-500",
    bgColor: "bg-orange-100",
    label: "Returned to Vendor",
    description: "You returned the package to the vendor",
    progress: 100,
  },
  rescheduled: {
    icon: "event",
    iconFamily: "MaterialIcons",
    color: "text-yellow-500",
    bgColor: "bg-yellow-100",
    label: "Rescheduled",
    description: "This delivery was rescheduled",
    progress: 10,
  },
  hold: {
    icon: "pause-circle",
    iconFamily: "MaterialIcons",
    color: "text-gray-500",
    bgColor: "bg-gray-100",
    label: "On Hold",
    description: "This delivery was put on hold",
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
  currentStatus: DeliveryStatus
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
  currentStatus: DeliveryStatus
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
// Delivery Next Action
// ====================

// const handleNavigate = (type) => {
//   if (!data) return;

//   const location =
//     type === "pickup"
//       ? `${data.pickupCoordinates.latitude},${data.pickupCoordinates.longitude}`
//       : `${data.dropoffCoordinates.latitude},${data.dropoffCoordinates.longitude}`;

//   const url = `https://www.google.com/maps/dir/?api=1&destination=${location}&travelmode=driving`;
//   Linking.openURL(url);
// };

// const handleCall = () => {
//   if (!data?.customerPhone) return;
//   Linking.openURL(`tel:${data.customerPhone}`);
// };

// ====================
// Delivery Next Action
// ====================

export const getDeliveryNextAction = (
  status: DeliveryStatus,
  deliveryId: string
): {
  text: string;
  action: () => void;
  route: Href;
} => {
  if (!status || !deliveryId) {
    return {
      text: "Invalid Delivery",
      action: () => router.push("/(drawer)/(tabs)/dashboard"),
      route: "/(drawer)/(tabs)/dashboard",
    };
  }

  switch (status) {
    case "confirmed":
    case "assigned":
      return {
        text: "Accept Delivery",
        // action: () => handleUpdateStatus("IN_TRANSIT"),
        action: () => router.push(`/requests`),
        route: `/requests`,
      };
    case "arrived_at_pickup":
    case "enroute_to_pickup":
    case "accepted":
      return {
        text: "Proceed To Pickup",
        // action: () => handleUpdateStatus("IN_TRANSIT"),
        action: () => router.push(`/delivery/${deliveryId}/pickup`),
        route: `/delivery/${deliveryId}/pickup`,
      };
    case "arrived_at_dropoff":
    case "in_transit":
    case "picked_up":
      return {
        text: "Continue Delivery",
        action: () => {
          showToast.success(
            "Order Delivery Started",
            "You are now on your way to the delivery location",
            { position: "top" }
          );
          router.push(`/delivery/${deliveryId}/dropoff`);
        },
        route: `/delivery/${deliveryId}/dropoff`,
      };
    case "delivered":
    case "completed":
      return {
        text: "Find New Delivery",
        action: () => router.push("/requests"),
        route: "/requests",
      };
    case "cancelled":
      return {
        text: "Report Issue",
        action: () => router.push(`/delivery/${deliveryId}/issues`),
        route: `/delivery/${deliveryId}/issues`,
      };
    default:
      return {
        text: "Delivery Halted",
        action: () => router.push(`/(drawer)/(tabs)/dashboard`),
        route: `/(drawer)/(tabs)/dashboard`,
      };
  }
};

export interface DeliveryStep {
  id: DeliveryStatus;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  isCompleted: boolean;
  isActive: boolean;
  timestamp?: string;
}

// Define the delivery steps based on the image
// export const deliverySteps: DeliveryStep[] = [
//   {
//     id: "pending",
//     title: "Order Placed",
//     description: "Your order is awaiting confirmation",
//     icon: "cube-outline",
//     isCompleted: true,
//     isActive: false,
//   },
//   {
//     id: "confirmed",
//     title: "Confirmed",
//     description: "Payment confirmed, order accepted",
//     icon: "checkmark-circle",
//     isCompleted: true,
//     isActive: false,
//     timestamp: "Sep 26, 2025 at 10:37 PM",
//   },
//   {
//     id: "assigned",
//     title: "Preparing",
//     description: "We're preparing your order",
//     icon: "cube-outline",
//     isCompleted: true,
//     isActive: false,
//     timestamp: "Sep 26, 2025 at 10:37 PM",
//   },
//   {
//     id: "accepted",
//     title: "Ready",
//     description: "Your order is ready",
//     icon: "checkmark-circle",
//     isCompleted: true,
//     isActive: false,
//     timestamp: "Sep 26, 2025 at 11:25 PM",
//   },
//   {
//     id: "enroute_to_pickup",
//     title: "Driver Assigned",
//     description: "A driver has been assigned",
//     icon: "person",
//     isCompleted: false,
//     isActive: true,
//   },
//   {
//     id: "picked_up",
//     title: "Picked Up",
//     description: "",
//     icon: "bicycle",
//     isCompleted: false,
//     isActive: false,
//   },
//   {
//     id: "delivered",
//     title: "2 more steps",
//     description: "Will appear as order progresses",
//     icon: "ellipsis-horizontal",
//     isCompleted: false,
//     isActive: false,
//   },
// ];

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
  currentStatus: DeliveryStatus
): boolean {
  const flow = getDeliveryFlow();
  const statusIndex = flow.indexOf(status);
  const currentIndex = flow.indexOf(currentStatus);
  return (
    statusIndex <= currentIndex && statusIndex !== -1 && currentIndex !== -1
  );
}
