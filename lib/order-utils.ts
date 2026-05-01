import { ThemeColorsMap } from "@/@package/shared/constants/colors";
import {
  Order,
  OrderStatus,
  OrderType,
  TransactionStatus,
  Vendor,
} from "@/@package/shared/types/schema";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { RenderIconProps } from "../components/ui/render-icon";

export interface StatusConfigItem extends Omit<RenderIconProps, "size"> {
  // featherIcon: keyof typeof Feather.glyphMap;
  // ioniconsIcon?: keyof typeof Ionicons.glyphMap;
  // materialIcon?: keyof typeof MaterialCommunityIcons.glyphMap;
  color: string;
  bgColor: string;
  label: string;
  description: string;
  progress: number;
}

// Order Type Icon mapping
export const ORDER_TYPE_ICONS: Record<
  OrderType,
  keyof typeof MaterialCommunityIcons.glyphMap
> = {
  delivery: "truck-fast-outline",
  pickup: "walk",
  dine_in: "silverware-fork-knife",
  pre_order: "calendar-clock",
};

export const STATUS_CONFIG: Record<OrderStatus, StatusConfigItem> = {
  placed: {
    featherIcon: "package",
    ioniconsIcon: "receipt-outline",
    color: "#3B82F6", // blue-500
    bgColor: "#DBEAFE", // blue-100
    label: "Placed",
    description: "Your order is awaiting confirmation",
    progress: 15,
  },
  confirmed: {
    featherIcon: "check-circle",
    ioniconsIcon: "checkmark-circle-outline",
    color: "#22C55E", // green-500
    bgColor: "#DCFCE7", // green-100
    label: "Confirmed",
    description: "Order has been confirmed",
    progress: 30,
  },
  paid: {
    featherIcon: "credit-card",
    ioniconsIcon: "card-outline",
    color: "#06B6D4", // cyan-500
    bgColor: "#CFFAFE", // cyan-100
    label: "Paid",
    description: "Payment received, awaiting processing",
    progress: 40,
  },
  preparing: {
    featherIcon: "clock",
    materialCommunityIcon: "chef-hat",
    color: "#F97316", // orange-500
    bgColor: "#FFEDD5", // orange-100
    label: "Preparing",
    description: "We're preparing your order",
    progress: 55,
  },
  ready: {
    featherIcon: "check-circle",
    ioniconsIcon: "checkmark-done-circle-outline",
    color: "#10B981", // emerald-500
    bgColor: "#D1FAE5", // emerald-100
    label: "Ready",
    description: "Your order is ready",
    progress: 70,
  },
  assigned: {
    featherIcon: "user-check",
    ioniconsIcon: "person-outline",
    color: "#8B5CF6", // purple-500
    bgColor: "#EDE9FE", // purple-100
    label: "Driver Assigned",
    description: "A driver has been assigned",
    progress: 75,
  },
  picked_up: {
    featherIcon: "truck",
    materialCommunityIcon: "bike-fast",
    color: "#6366F1", // indigo-500
    bgColor: "#E0E7FF", // indigo-100
    label: "Picked Up",
    description: "Order collected by driver",
    progress: 85,
  },
  served: {
    featherIcon: "coffee",
    materialCommunityIcon: "silverware-fork-knife",
    color: "#16A34A", // green-600
    bgColor: "#DCFCE7", // green-100
    label: "Served",
    description: "Order served to your table",
    progress: 90,
  },
  delivered: {
    featherIcon: "home",
    ioniconsIcon: "home-outline",
    color: "#16A34A", // green-600
    bgColor: "#DCFCE7", // green-100
    label: "Delivered",
    description: "Order delivered to your address",
    progress: 95,
  },
  completed: {
    featherIcon: "check-circle",
    ioniconsIcon: "checkmark-done-circle",
    color: "#059669", // emerald-600
    bgColor: "#D1FAE5", // emerald-100
    label: "Completed",
    description: "Order fulfillment complete",
    progress: 100,
  },
  cancelled: {
    featherIcon: "x-circle",
    ioniconsIcon: "close-circle-outline",
    color: "#EF4444", // red-500
    bgColor: "#FEE2E2", // red-100
    label: "Cancelled",
    description: "This order was cancelled",
    progress: 100,
  },
  refunded: {
    featherIcon: "rotate-ccw",
    ioniconsIcon: "refresh-outline",
    color: "#3B82F6", // blue-500
    bgColor: "#DBEAFE", // blue-100
    label: "Refunded",
    description: "Payment has been refunded",
    progress: 100,
  },
  disputed: {
    featherIcon: "alert-triangle",
    ioniconsIcon: "warning-outline",
    color: "#EF4444", // red-500
    bgColor: "#FEE2E2", // red-100
    label: "Disputed",
    description: "This order was disputed",
    progress: 100,
  },
  returned: {
    featherIcon: "corner-down-left",
    ioniconsIcon: "return-down-back-outline",
    color: "#3B82F6", // blue-500
    bgColor: "#DBEAFE", // blue-100
    label: "Returned",
    description: "This order was returned",
    progress: 100,
  },
  expired: {
    featherIcon: "clock",
    ioniconsIcon: "time-outline",
    color: "#EF4444", // red-500
    bgColor: "#FEE2E2", // red-100
    label: "Expired",
    description: "This order has expired",
    progress: 100,
  },
};

// export const TERMINAL_ORDER_STATUSES: OrderStatus[] = [
//   "completed",
//   "cancelled",
//   "refunded",
//   "disputed",
//   "returned",
//   "expired",
// ];



// TODO: Verify better name
// Active/Processing statuses (orders that need attention)
export const PENDING_STATUSES: OrderStatus[] = ["placed", "confirmed"];

// Active/Processing statuses (orders that need attention)
export const ACTIVE_STATUSES: OrderStatus[] = [
  "paid",
  "preparing",
  "ready",
  "assigned",
  "picked_up",
];

// Terminal/Completed statuses
export const TERMINAL_STATUSES: OrderStatus[] = [
  "served",
  "delivered",
  "completed",
  // "cancelled",
  // "refunded",
  // "disputed",
  // "returned",
  // "expired",
];

// Exception statuses
export const EXCEPTION_STATUSES: OrderStatus[] = [
  "cancelled",
  "refunded",
  "disputed",
  "returned",
  "expired",
];


export const FULL_ORDER_FLOW: OrderStatus[] = [
  // ...TERMINAL_ORDER_STATUSES,
  ...PENDING_STATUSES,
  ...ACTIVE_STATUSES,
  ...TERMINAL_STATUSES,
  ...EXCEPTION_STATUSES,
];

// Order type specific flows
export const ORDER_FLOWS: Record<OrderType, OrderStatus[]> = {
  pickup: [
    "placed",
    "confirmed",
    "preparing",
    "ready",
    "picked_up",
    "completed",
  ],
  delivery: [
    "placed",
    "confirmed",
    "preparing",
    "ready",
    "assigned",
    "picked_up",
    "delivered",
    "completed",
  ],
  dine_in: ["placed", "confirmed", "preparing", "ready", "served", "completed"],
  pre_order: ["placed", "preparing", "ready", "completed"],
};

/**
 * Generates a dynamic tracking flow based on the order's history and core lifecycle.
 * Slots in exceptional statuses (like cancelled) and stops at terminal states.
 */
export const getOrderTrackingFlow = (order: Order) => {
  const baseFlow = [...ORDER_FLOWS[order.type || "delivery"]];
  const history = (order.statuses) || [];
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
          // If previous history status isn't in flow either, just append before current or at end
          const currentIdx = flow.indexOf(order.status);
          if (currentIdx !== -1) {
            flow.splice(currentIdx, 0, status);
          } else {
            flow.push(status);
          }
        }
      }
    }
  });

  // 3. Truncate at terminal status if reached
  const firstTerminalInFlow = flow.find((s) => TERMINAL_STATUSES.includes(s));
  if (firstTerminalInFlow) {
    const terminalIdx = flow.indexOf(firstTerminalInFlow);
    // If the terminal status has occurred or is the current status, stop there
    if (historyStatuses.includes(firstTerminalInFlow) || order.status === firstTerminalInFlow) {
      flow = flow.slice(0, terminalIdx + 1);
    }
  }

  return flow;
};

// Get flow for order type
export function getOrderFlow(orderType: OrderType): OrderStatus[] {
  return ORDER_FLOWS[orderType] || [];
}

// Get next valid status in flow (vendor/driver can advance to this)
export function getNextOrderStatus(
  currentStatus: OrderStatus,
  orderType: OrderType,
): OrderStatus | null {
  const flow = getOrderFlow(orderType);
  const currentIndex = flow.indexOf(currentStatus);
  if (currentIndex === -1 || currentIndex === flow.length - 1) return null;
  return flow[currentIndex + 1];
}

// Status transition for modal (label, description, requiresNote)
export interface StatusTransition {
  from: OrderStatus;
  to: OrderStatus;
  label?: string;
  description?: string;
  requiresNote?: boolean;
}

// Exception statuses that can be chosen from most states (for transition list)
const TRANSITION_EXCEPTION_STATUSES: OrderStatus[] = ["cancelled", "refunded"];

export function getValidStatusTransitions(
  currentStatus: OrderStatus,
  orderType: OrderType,
): StatusTransition[] {
  const nextStatus = getNextOrderStatus(currentStatus, orderType);
  const transitions: StatusTransition[] = [];

  if (nextStatus) {
    const config = getStatusConfig(nextStatus);
    transitions.push({
      from: currentStatus,
      to: nextStatus,
      label: config.label,
      description: config.description,
      requiresNote:
        nextStatus === "ready" ||
        nextStatus === "cancelled" ||
        nextStatus === "refunded",
    });
  }

  TRANSITION_EXCEPTION_STATUSES.forEach((status) => {
    const config = getStatusConfig(status);
    transitions.push({
      from: currentStatus,
      to: status,
      label: config.label,
      description: config.description,
      requiresNote: status === "cancelled" || status === "refunded",
    });
  });

  return transitions;
}

// Check if order is waiting for driver action (delivery: ready → assigned → picked_up → delivered)
export function isWaitingForDriverAction(
  orderType: OrderType,
  status: OrderStatus,
): boolean {
  return (
    orderType === "delivery" &&
    (["ready", "assigned", "picked_up"] as OrderStatus[]).includes(status)
  );
}

// Get status message for driver-waiting UI
export function getDriverStatusMessage(status: OrderStatus): {
  title: string;
  description: string;
} {
  const messages: Record<string, { title: string; description: string }> = {
    ready: {
      title: "Order Ready – Awaiting Pickup",
      description:
        "The order is ready for pickup. You'll be notified when the driver arrives.",
    },
    assigned: {
      title: "Driver Assigned – Awaiting Pickup",
      description:
        "A driver has been assigned and is on the way to pick up. You'll be notified when they arrive.",
    },
    picked_up: {
      title: "Order Picked Up – In Transit",
      description:
        "The driver has collected the order and is delivering to the customer. Track delivery progress.",
    },
  };
  return (
    messages[status] || {
      title: "Driver Action Required",
      description:
        "Please wait while the driver updates the delivery status. You will be notified of any changes.",
    }
  );
}

// Get status progress percentage
export function getStatusProgress(
  currentStatus: OrderStatus,
  orderType: OrderType,
): number {
  const flow = getOrderFlow(orderType);
  const currentIndex = flow.indexOf(currentStatus);
  if (currentIndex === -1) return STATUS_CONFIG[currentStatus]?.progress || 0;
  return Math.round(((currentIndex + 1) / flow.length) * 100);
}

// Check if a status is completed in the flow
export function isStatusCompleted(
  status: OrderStatus,
  currentStatus: OrderStatus,
  orderType: OrderType,
): boolean {
  const flow = getOrderFlow(orderType);
  const statusIndex = flow.indexOf(status);
  const currentIndex = flow.indexOf(currentStatus);
  return (
    statusIndex <= currentIndex && statusIndex !== -1 && currentIndex !== -1
  );
}

/**
 * Gets the index of a status in the full order flow.
 */
export function getOrderStatusIndex(status: OrderStatus): number {
  return FULL_ORDER_FLOW.indexOf(status);
}

/**
 * Returns true if the current status has transitioned past the target status.
 */
export function isOrderStatusAfter(
  current: OrderStatus,
  target: OrderStatus,
): boolean {
  const currentIndex = getOrderStatusIndex(current);
  const targetIndex = getOrderStatusIndex(target);
  return (
    currentIndex > targetIndex && currentIndex !== -1 && targetIndex !== -1
  );
}

/**
 * Returns true if the current status has reached or passed the target status.
 */
export function isOrderStatusAtOrAfter(
  current: OrderStatus,
  target: OrderStatus,
): boolean {
  const currentIndex = getOrderStatusIndex(current);
  const targetIndex = getOrderStatusIndex(target);
  return (
    currentIndex >= targetIndex && currentIndex !== -1 && targetIndex !== -1
  );
}

// Check if status is terminal
export function isTerminalStatus(status: OrderStatus): boolean {
  return TERMINAL_STATUSES.includes(status);
}

// Check if status is active
export function isActiveStatus(status: OrderStatus): boolean {
  return ACTIVE_STATUSES.includes(status);
}

// Check if status is active
export function isPendingStatus(status: OrderStatus): boolean {
  return PENDING_STATUSES.includes(status);
}

// Check if status is exception
export function isExceptionStatus(status: OrderStatus): boolean {
  return EXCEPTION_STATUSES.includes(status);
}

// Get order type label
export function getOrderTypeLabel(orderType: OrderType): string {
  const labels: Record<OrderType, string> = {
    pickup: "Take Away",
    delivery: "Delivery",
    dine_in: "Dine In",
    pre_order: "Pre Order",
  };
  return labels[orderType] || orderType;
}

// Get status configuration
export function getStatusConfig(status: OrderStatus): StatusConfigItem {
  return STATUS_CONFIG[status] || STATUS_CONFIG.placed;
}

// Payment waiting: vendor cannot advance until customer pays
export function isWaitingForPayment(order: {
  status: OrderStatus;
  vendor?: Vendor;
}): boolean {
  const autoAccept = order.vendor?.settings?.orderOptions?.autoAccept ?? false;
  if (autoAccept && (order.status === "placed" || order.status === "confirmed"))
    return true;
  if (!autoAccept && order.status === "confirmed") return true;
  return false;
}

export interface PaymentStatusConfig {
  icon: keyof typeof Feather.glyphMap;
  color: string;
  label: string;
}
// Payment Status
export function getPaymentStatusConfig(
  status: TransactionStatus,
  color: ThemeColorsMap,
) {
  const config: Record<TransactionStatus, PaymentStatusConfig> = {
    successful: {
      icon: "check-circle",
      color: color.success,
      label: "Paid",
    },
    failed: {
      icon: "x-circle",
      color: color.destructive,
      label: "Failed",
    },
    pending: {
      icon: "clock",
      color: color.warning,
      label: "Pending",
    },
    updated: {
      icon: "refresh-cw",
      color: color.warning,
      label: "Updated",
    },
    cancelled: {
      icon: "x-circle",
      color: color.destructive,
      label: "Cancelled",
    },
    refunded: {
      icon: "rotate-ccw",
      color: color.warning,
      label: "Refunded",
    },
    processing: {
      icon: "clock",
      color: color.warning,
      label: "Processing",
    },
  };

  return config[status] || config.processing;
}
