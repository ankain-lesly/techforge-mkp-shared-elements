import { ActionSheetAction } from "@/@package/shared/components/modal/action-sheet-modal";
import { ButtonProps } from "@/@package/shared/components/ui/button";
import {
  Delivery,
  DeliveryLocation,
  DeliveryStatus,
  UserType,
} from "@/@package/shared/types/schema";
import { Alert, Linking, Platform } from "react-native";
import { LocationCoords } from "../types";
import { StatusConfigItem } from "./order-utils";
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

// export interface DeliveryStatusConfigProps extends Omit<RenderIconProps, "size"> {
//   color?: string;
//   bgColor?: string;
//   label: string;
//   description: string;
//   progress: number;
// }

export const DELIVERY_STATUS_CONFIG: Record<DeliveryStatus, StatusConfigItem> =
  {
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

// export const TERMINAL_DELIVERY_STATUSES: DeliveryStatus[] = [
//   "completed",
//   "rejected",
//   "cancelled",
//   "failed",
//   "returned_to_vendor",
// ];

// Delivery flow for standard deliveries
export const DELIVERY_FLOW: DeliveryStatus[] = [
  "pending", // remove

  "confirmed",
  "assigned",
  "accepted",

  "enroute_to_pickup", // remove
  "arrived_at_pickup", // remove

  "picked_up",

  "in_transit", // remove
  "arrived_at_dropoff", // remove

  "delivered",
  "completed",
];

// Delivery flow for standard deliveries
export const VISIBLE_DELIVERY_FLOW: DeliveryStatus[] = [
  "pending", // remove

  "confirmed",
  "assigned",
  "accepted",

  // "enroute_to_pickup", // remove
  // "arrived_at_pickup", // remove

  "picked_up",

  "in_transit", // remove
  // "arrived_at_dropoff", // remove

  "delivered",
  // "completed",
];

// Exception statuses that can occur from any state
export const EXCEPTION_STATUSES: DeliveryStatus[] = [
  "rejected",
  "cancelled",
  "failed",
  "reassigned",
  "returned_to_vendor",
  "rescheduled",
  "hold",
];

export const FULL_DELIVERY_FLOW: DeliveryStatus[] = [
  ...DELIVERY_FLOW,
  ...EXCEPTION_STATUSES,
];

// build the tracking flow
const buildTrackingFlow = (delivery: Delivery, baseFlow: DeliveryStatus[]) => {
  const history = delivery.history || [];
  const historyStatuses = history.map((s) => s.status);

  // 1. Start with base flow
  let flow = [...baseFlow];

  // 2. Slot in statuses from history that aren't in the base flow
  historyStatuses.forEach((status, index) => {
    if (!flow.includes(status)) {
      if (index === 0) {
        flow.unshift(status);
      } else {
        const prevStatus = historyStatuses[index - 1];
        const prevIdxInFlow = flow.indexOf(prevStatus);
        if (prevIdxInFlow !== -1) {
          flow.splice(prevIdxInFlow + 1, 0, status);
        } else {
          const currentIdx = flow.indexOf(delivery.status);
          if (currentIdx !== -1) {
            flow.splice(currentIdx, 0, status);
          } else {
            flow.push(status);
          }
        }
      }
    }
  });

  // 3. Truncate at terminal status
  const firstTerminalInFlow = flow.find((s) => EXCEPTION_STATUSES.includes(s));
  if (firstTerminalInFlow) {
    const terminalIdx = flow.indexOf(firstTerminalInFlow);
    if (
      historyStatuses.includes(firstTerminalInFlow) ||
      delivery.status === firstTerminalInFlow
    ) {
      flow = flow.slice(0, terminalIdx + 1);
    }
  }

  return flow;
};

/**
 * Generates a dynamic tracking flow based on the delivery's history and core lifecycle.
 */
export const getDeliveryTrackingFlow = (delivery: Delivery) => {
  return buildTrackingFlow(delivery, VISIBLE_DELIVERY_FLOW);
};

/**
 * Generates a dynamic tracking flow based on the delivery's history and core lifecycle.
 */
export const getDeliveryFullTrackingFlow = (delivery: Delivery) => {
  return buildTrackingFlow(delivery, DELIVERY_FLOW);
};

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
  return EXCEPTION_STATUSES.includes(status);
}

/** True while driver navigation should publish GPS and compute live routes */
export function shouldRunLiveNavigation(
  status: DeliveryStatus,
  delivery?: Pick<Delivery, "type">,
): boolean {
  if (isTerminalDeliveryStatus(status)) return false;
  if (delivery?.type === "scheduled" && status === "accepted") return false;
  return !isStatusAtOrAfter(status, "delivered");
}

// const DRIVER_REQUEST_POOL_STATUSES: DeliveryStatus[] = [
//   "pending",
//   "confirmed",
//   "assigned",
// ];

// const DRIVER_NAVIGATION_STATUSES: DeliveryStatus[] = [
//   "enroute_to_pickup",
//   "arrived_at_pickup",
//   "picked_up",
//   "in_transit",
//   "arrived_at_dropoff",
// ];

// /** Whether the authenticated driver may open delivery detail or navigation. */
// export function canDriverAccessDelivery(
//   delivery: Pick<Delivery, "driverId" | "status" | "type">,
//   driverId: string | undefined,
//   mode: "detail" | "navigation",
// ): boolean {
//   if (!driverId) return false;

//   const isAssignedDriver = delivery.driverId === driverId;
//   const inRequestPool =
//     DRIVER_REQUEST_POOL_STATUSES.includes(delivery.status) &&
//     (!delivery.driverId || delivery.driverId === driverId);

//   if (mode === "detail") {
//     return isAssignedDriver || inRequestPool;
//   }

//   if (!isAssignedDriver) return false;

//   if (delivery.type === "scheduled" && delivery.status === "accepted") {
//     return false;
//   }

//   if (delivery.type !== "scheduled" && delivery.status === "accepted") {
//     return true;
//   }

//   return DRIVER_NAVIGATION_STATUSES.includes(delivery.status);
// }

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

/**
 * Gets the index of a status in the full delivery flow.
 */
export function getDeliveryStatusIndex(status: DeliveryStatus): number {
  return [...DELIVERY_FLOW, ...EXCEPTION_STATUSES].indexOf(status);
}

/**
 * Returns true if the current status has transitioned past the target status.
 */
export function isStatusAfter(
  current: DeliveryStatus,
  target: DeliveryStatus,
): boolean {
  const currentIndex = getDeliveryStatusIndex(current);
  const targetIndex = getDeliveryStatusIndex(target);
  return (
    currentIndex > targetIndex && currentIndex !== -1 && targetIndex !== -1
  );
}

/**
 * Returns true if the current status has reached or passed the target status.
 */
export function isStatusAtOrAfter(
  current: DeliveryStatus,
  target: DeliveryStatus,
): boolean {
  const currentIndex = getDeliveryStatusIndex(current);
  const targetIndex = getDeliveryStatusIndex(target);
  return (
    currentIndex >= targetIndex && currentIndex !== -1 && targetIndex !== -1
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
  | "call_customer"
  | "call_vendor"
  | "call_driver"
  | "navigate"
  | "navigate_pickup"
  | "navigate_dropoff"
  | "accept"
  | "start_delivery"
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

  // Pickup Address
  const pickupAddressLoc = d?.locations?.find(
    (location) => location.type === "pickup",
  );
  // Dropoff Address
  const dropoffAddressLoc = d?.locations?.find(
    (location) => location.type === "dropoff",
  );

  const pickupCoords = pickupAddressLoc
    ? {
        latitude: Number(pickupAddressLoc.latitude),
        longitude: Number(pickupAddressLoc.longitude),
      }
    : undefined;

  const dropoffCoords = dropoffAddressLoc
    ? {
        latitude: Number(dropoffAddressLoc.latitude),
        longitude: Number(dropoffAddressLoc.longitude),
      }
    : undefined;

  return { pickup, pickupCoords, dropoff, dropoffCoords };
}

export const openGoogleOrAppleMaps = async (
  destination?: LocationCoords | DeliveryLocation,
  origin?: LocationCoords | DeliveryLocation,
) => {
  if (!destination) return console.warn("Provide a destination");
  const { latitude: destLat, longitude: destLng } = destination;
  const { latitude: originLat, longitude: originLng } = origin || {};

  // Construct Google Maps URL
  let googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}&travelmode=driving`;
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

  // const isCompleted = delivery?.status === "completed";
  // Universal Actions
  // const isHeadingToPickup = ["assigned", "accepted", "enroute_to_pickup", "arrived_at_pickup"].includes(delivery.status);

  // if (!) {
  // actions.push({
  //   id: "navigate_pickup",
  //   title: "Navigate to Pickup",
  //   featherIcon: "map-pin",
  //   _remove:
  //     isStatusAfter(delivery.status, "accepted") &&
  //     isStatusAtOrAfter(delivery.status, "picked_up"),
  // });
  // } else {
  // actions.push({
  //   id: "navigate_dropoff",
  //   title: "Navigate to Dropoff",
  //   featherIcon: "map-pin",
  //   _remove: !isStatusAtOrAfter(delivery.status, "picked_up") && !isCompleted,
  // });
  // }

  if (userType === "driver") {
    actions.push(
      {
        id: "call_customer",
        title: "Call Customer",
        featherIcon: "phone",
      },
      {
        id: "call_vendor",
        title: "Call Vendor",
        featherIcon: "phone",
      },
    );
  } else if (userType === "vendor") {
    actions.push({
      id: "call_customer",
      title: "Call Customer",
      featherIcon: "phone",
    });
  } else if (userType === "customer") {
    actions.push(
      {
        id: "call_vendor",
        title: "Call Vendor",
        featherIcon: "phone",
      },
      {
        id: "call_driver",
        title: "Call Driver",
        featherIcon: "phone",
      },
    );
  }

  if ((["driver", "vendor"] as UserType[]).includes(userType)) {
    // Status Based Actions
    switch (delivery.status) {
      // case "confirmed":
      // case "assigned":
      //   actions.push({
      //     id: "accept",
      //     title: "Accept Delivery",
      //     featherIcon: "check-circle",
      //     isSelected: true,
      //   });
      //   break;
      // case "accepted":
      // case "enroute_to_pickup":
      // case "arrived_at_pickup":
      //   actions.push({
      //     id: "confirm_pickup",
      //     title: "Confirm Pickup",
      //     featherIcon: "map-pin",
      //   });
      //   break;
      // case "picked_up":
      // case "in_transit":
      // case "arrived_at_dropoff":
      //   actions.push({
      //     id: "confirm_delivery",
      //     title: "Confirm Delivery",
      //     featherIcon: "package",
      //   });
      //   break;
      case "delivered":
        actions.push({
          id: "view_receipt",
          title: "View Receipt",
          featherIcon: "file-text",
          isMuted: true,
        });
        break;
      case "cancelled":
        actions.push({
          id: "reopen",
          title: "Reopen Delivery",
          featherIcon: "rotate-ccw",
          isSelected: true,
        });
        break;
    }

    // if (
    //   // TODO: Can cancel delivery if not pickedup
    //   isStatusAtOrAfter(delivery.status, "accepted") &&
    //   delivery.status !== "cancelled" &&
    //   delivery.status !== "delivered" &&
    //   delivery.status !== "completed"
    // ) {
    //   actions.push({
    //     id: "cancel",
    //     title: "Cancel Delivery",
    //     featherIcon: "slash",
    //     isMuted: true,
    //   });
    // }
  }
  // Safety Actions
  actions.push({
    id: "report_issue",
    title: "Report Issue",
    featherIcon: "alert-triangle",
    isDestructive: true,
  });

  // TODO: Support Action

  return actions.filter((o) => !filter.includes(o.id));
}

export function getDeliveryNextActionNew(
  delivery: Pick<Delivery, "status" | "type"> & {
    scheduledWindows?: Delivery["scheduledWindows"];
  },
): NextAction | NextAction[] {
  const { status, type, scheduledWindows } = delivery;
  log({ status, type, scheduledWindows });
  const startGraceMs = 5 * 60 * 1000; // 5 minutes
  const canStartScheduled =
    !!scheduledWindows?.startAt &&
    new Date(scheduledWindows.startAt).getTime() - startGraceMs <= Date.now();

  switch (status) {
    case "confirmed":
      return {
        id: "accept",
        button: {
          variant: "theme",
          // className: "flex-1",
          text: "Accept Delivery",
          rightIcon: "arrow-right",
        },
      };
    case "assigned":
      return [
        {
          id: "reject",
          button: {
            variant: "destructive",
            text: "Decline",
            className: "flex-none",
          },
        },
        {
          id: "accept",
          button: {
            variant: "theme",
            text: "Accept Delivery",
            rightIcon: "arrow-right",
          },
        },
      ];
    case "arrived_at_pickup":
    case "enroute_to_pickup":
      return {
        id: "confirm_pickup",
        button: {
          variant: "primary",
          text: "Next: Pickup & Confirm",
          rightIcon: "arrow-right",
        },
      };
    case "accepted":
      if (type === "scheduled") {
        return {
          id: "start_delivery",
          button: {
            variant: "theme",
            text: canStartScheduled
              ? "Start Delivery"
              : "Start at scheduled time",
            rightIcon: "arrow-right",
            disabled: !canStartScheduled,
          },
        };
      }
      return {
        id: "confirm_pickup",
        button: {
          variant: "primary",
          text: "Next: Pickup & Confirm",
          rightIcon: "arrow-right",
        },
      };
    case "arrived_at_dropoff":
    case "in_transit":
    case "picked_up":
      return {
        id: "confirm_delivery",
        button: {
          variant: "primary",
          text: "Next: Confirm Delivery",
          rightIcon: "arrow-right",
        },
      };
    case "delivered":
    case "completed":
      return {
        id: "find_new_delivery",
        button: {
          text: "Find New Delivery",
          variant: "theme",
          rightIcon: "arrow-right",
        },
      };
    default:
      return [];
  }
}

export const getDeliveryPrimaryAction = (
  delivery: Pick<Delivery, "status" | "type"> & {
    scheduledWindows?: Delivery["scheduledWindows"];
  },
) => {
  const action = getDeliveryNextActionNew(delivery);
  return Array.isArray(action) ? action : [action];
};
