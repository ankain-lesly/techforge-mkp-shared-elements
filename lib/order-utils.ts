import { ActionSheetAction } from "@/@package/shared/components/modal/action-sheet-modal";
import { ThemeColorsMap } from "@/@package/shared/constants/colors";
import {
  Order,
  OrderStatus,
  OrderType,
  TransactionStatus,
  Vendor,
} from "@/@package/shared/types/schema";
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Linking } from "react-native";

export interface StatusConfigItem {
  icon: keyof typeof Feather.glyphMap;
  ionicon?: keyof typeof Ionicons.glyphMap;
  materialIcon?: keyof typeof MaterialCommunityIcons.glyphMap;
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
    icon: "package",
    ionicon: "receipt-outline",
    color: "#3B82F6", // blue-500
    bgColor: "#DBEAFE", // blue-100
    label: "Placed",
    description: "Your order is awaiting confirmation",
    progress: 15,
  },
  confirmed: {
    icon: "check-circle",
    ionicon: "checkmark-circle-outline",
    color: "#22C55E", // green-500
    bgColor: "#DCFCE7", // green-100
    label: "Confirmed",
    description: "Order has been confirmed",
    progress: 30,
  },
  paid: {
    icon: "credit-card",
    ionicon: "card-outline",
    color: "#06B6D4", // cyan-500
    bgColor: "#CFFAFE", // cyan-100
    label: "Paid",
    description: "Payment received, awaiting processing",
    progress: 40,
  },
  preparing: {
    icon: "clock",
    materialIcon: "chef-hat",
    color: "#F97316", // orange-500
    bgColor: "#FFEDD5", // orange-100
    label: "Preparing",
    description: "We're preparing your order",
    progress: 55,
  },
  ready: {
    icon: "check-circle",
    ionicon: "checkmark-done-circle-outline",
    color: "#10B981", // emerald-500
    bgColor: "#D1FAE5", // emerald-100
    label: "Ready",
    description: "Your order is ready",
    progress: 70,
  },
  assigned: {
    icon: "user-check",
    ionicon: "person-outline",
    color: "#8B5CF6", // purple-500
    bgColor: "#EDE9FE", // purple-100
    label: "Driver Assigned",
    description: "A driver has been assigned",
    progress: 75,
  },
  picked_up: {
    icon: "truck",
    materialIcon: "bike-fast",
    color: "#6366F1", // indigo-500
    bgColor: "#E0E7FF", // indigo-100
    label: "Picked Up",
    description: "Order collected by driver",
    progress: 85,
  },
  served: {
    icon: "coffee",
    materialIcon: "silverware-fork-knife",
    color: "#16A34A", // green-600
    bgColor: "#DCFCE7", // green-100
    label: "Served",
    description: "Order served to your table",
    progress: 90,
  },
  delivered: {
    icon: "home",
    ionicon: "home-outline",
    color: "#16A34A", // green-600
    bgColor: "#DCFCE7", // green-100
    label: "Delivered",
    description: "Order delivered to your address",
    progress: 95,
  },
  completed: {
    icon: "check-circle",
    ionicon: "checkmark-done-circle",
    color: "#059669", // emerald-600
    bgColor: "#D1FAE5", // emerald-100
    label: "Completed",
    description: "Order fulfillment complete",
    progress: 100,
  },
  cancelled: {
    icon: "x-circle",
    ionicon: "close-circle-outline",
    color: "#EF4444", // red-500
    bgColor: "#FEE2E2", // red-100
    label: "Cancelled",
    description: "This order was cancelled",
    progress: 100,
  },
  refunded: {
    icon: "rotate-ccw",
    ionicon: "refresh-outline",
    color: "#3B82F6", // blue-500
    bgColor: "#DBEAFE", // blue-100
    label: "Refunded",
    description: "Payment has been refunded",
    progress: 100,
  },
  disputed: {
    icon: "alert-triangle",
    ionicon: "warning-outline",
    color: "#EF4444", // red-500
    bgColor: "#FEE2E2", // red-100
    label: "Disputed",
    description: "This order was disputed",
    progress: 100,
  },
  returned: {
    icon: "corner-down-left",
    ionicon: "return-down-back-outline",
    color: "#3B82F6", // blue-500
    bgColor: "#DBEAFE", // blue-100
    label: "Returned",
    description: "This order was returned",
    progress: 100,
  },
  expired: {
    icon: "clock",
    ionicon: "time-outline",
    color: "#EF4444", // red-500
    bgColor: "#FEE2E2", // red-100
    label: "Expired",
    description: "This order has expired",
    progress: 100,
  },
};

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

// Active/Processing statuses (orders that need attention)
export const ACTIVE_STATUSES: OrderStatus[] = [
  "placed",
  "confirmed",
  "paid",
  "preparing",
  "ready",
  "assigned",
  "picked_up",
];

// Terminal/Completed statuses
export const TERMINAL_STATUSES: OrderStatus[] = [
  "completed",
  "delivered",
  "served",
  "cancelled",
  "refunded",
  "disputed",
  "returned",
  "expired",
];

// Exception statuses
export const EXCEPTION_STATUSES: OrderStatus[] = [
  "cancelled",
  "refunded",
  "disputed",
  "returned",
  "expired",
];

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
  label: string;
  description: string;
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

// Check if status is terminal
export function isTerminalStatus(status: OrderStatus): boolean {
  return TERMINAL_STATUSES.includes(status);
}

// Check if status is active
export function isActiveStatus(status: OrderStatus): boolean {
  return ACTIVE_STATUSES.includes(status);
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

// Context menu actions for order cards (dynamic by status)
export type VendorOrderContextActionId =
  | "accept"
  | "reject"
  | "delay"
  | "cancel"
  | "view_details"
  | "start_preparing"
  | "mark_ready"
  | "pay_confirmed_order"
  | "awaiting_driver"
  | "update_status";

export interface OrderContextActionConfig extends ActionSheetAction {
  id: VendorOrderContextActionId;
}

export function getOrderContextActions(
  order: Order,
): OrderContextActionConfig[] {
  const terminal = isTerminalStatus(order.status);
  const active = isActiveStatus(order.status);

  const actions: OrderContextActionConfig[] = [
    // if (terminal) {
    //   return [
    {
      id: "view_details",
      title: "View Details",
      systemIcon: "doc.text",
      featherIcon: "file-text",
      _remove: !terminal,
    },

    // if (order.status === "placed") {
    //   actions.push(
    {
      id: "accept",
      title: "Accept Order",
      systemIcon: "checkmark.circle",
      featherIcon: "check-circle",
      _remove: order.status !== "placed",
    },
    {
      id: "reject",
      title: "Reject",
      systemIcon: "xmark.circle",
      featherIcon: "x-circle",
      isDestructive: true,
      _remove: order.status !== "placed",
    },
    //   );
    //   // } else if (order.status === "confirmed" || order.status === "paid") {
    // } else if (order.status === "confirmed") {
    //   actions.push(
    {
      id: "pay_confirmed_order",
      title: "Awaiting Customer Payment",
      systemIcon: "creditcard.fill",
      featherIcon: "credit-card",
      _remove: order.status !== "confirmed",
    },
    {
      id: "cancel",
      title: "Cancel Order",
      systemIcon: "xmark.circle",
      featherIcon: "x-circle",
      isDestructive: true,
      _remove: order.status !== "confirmed",
    },
    //   );
    // } else if (order.status === "paid") {
    //   actions.push(
    {
      id: "start_preparing",
      title: "Start Preparing",
      systemIcon: "frying.pan",
      featherIcon: "play-circle",
      _remove: order.status !== "paid",
    },
    {
      id: "delay",
      title: "Delay Notification",
      systemIcon: "clock",
      featherIcon: "clock",
      _remove: order.status !== "paid",
    },
    {
      id: "cancel",
      title: "Cancel Order",
      systemIcon: "xmark.circle",
      featherIcon: "x-circle",
      isDestructive: true,
      _remove: order.status !== "paid",
    },
    //   );
    // } else if (order.status === "preparing") {
    //   actions.push(
    {
      id: "mark_ready",
      title: "Mark as Ready",
      systemIcon: "bag.badge.plus",
      featherIcon: "package",
      _remove: order.status !== "preparing",
    },
    {
      id: "delay",
      title: "Delay Notification",
      systemIcon: "clock",
      featherIcon: "clock",
      _remove: order.status !== "preparing",
    },
    {
      id: "cancel",
      title: "Cancel Order",
      systemIcon: "xmark.circle",
      featherIcon: "x-circle",
      isDestructive: true,
      _remove: order.status !== "preparing",
    },
    //   );
    // } else if (isWaitingForDriverAction(order.type, order.status)) {
    //   actions.push(
    {
      id: "awaiting_driver",
      title: "Driver is on the way",
      systemIcon: "truck.box",
      featherIcon: "truck",
      _remove: isWaitingForDriverAction(order.type, order.status),
    },
    // {
    //   id: "delay",
    //   title: "Delay Notification",
    //   systemIcon: "clock",
    //   featherIcon: "clock",
    // _remove: isWaitingForDriverAction(order.type, order.status),
    // },
    {
      id: "cancel",
      title: "Cancel Order",
      systemIcon: "xmark.circle",
      featherIcon: "x-circle",
      isDestructive: true,
      _remove: isWaitingForDriverAction(order.type, order.status),
    },
    //   );
    // } else {
    //   actions.push(
    //     {
    //       id: "delay",
    //       title: "Delay Notification",
    //       systemIcon: "clock",
    //       featherIcon: "clock",
    //     },
    //     {
    //       id: "cancel",
    //       title: "Cancel Order",
    //       systemIcon: "xmark.circle",
    //       featherIcon: "x-circle",
    //       isDestructive: true,
    //     },
    //   );
    // }

    // actions.push(
    //   {
    //     id: "view_details",
    //     title: "View Details",
    //     systemIcon: "doc.text",
    //     featherIcon: "file-text",
    //   },
    {
      id: "update_status",
      title: "Update Order State",
      systemIcon: "pencil.circle",
      featherIcon: "check-square",
      _remove: !active,
    },
    // );
  ];
  return actions;
}

// Timeline step for order progress UI
export interface OrderTimelineStep {
  status: OrderStatus;
  label: string;
  icon: keyof typeof Feather.glyphMap;
  completed: boolean;
  isCurrent: boolean;
}

export function getOrderTimelineSteps(order: {
  type: OrderType;
  status: OrderStatus;
}): {
  steps: OrderTimelineStep[];
  currentStepIndex: number;
  totalSteps: number;
} {
  const flow = getOrderFlow(order.type);
  const currentIndex = flow.indexOf(order.status);
  const totalSteps = flow.length;

  const steps: OrderTimelineStep[] = flow.map((status, idx) => {
    const config = getStatusConfig(status);
    const completed = isStatusCompleted(status, order.status, order.type);
    const isCurrent = idx === currentIndex;
    return {
      status,
      label: config.label,
      icon: config.icon,
      completed,
      isCurrent,
    };
  });

  return {
    steps,
    currentStepIndex: currentIndex >= 0 ? currentIndex : 0,
    totalSteps,
  };
}

// Primary CTA for order detail screen: next actionable status update
export interface PrimaryOrderActionConfig {
  label: string;
  actionId: VendorOrderContextActionId;
  icon: keyof typeof Feather.glyphMap;
  nextStatus?: OrderStatus;
  showPaymentAlert: boolean;
  showDriverAlert: boolean;
  disabled?: boolean;
}

const PAYMENT_REQUIRED_MESSAGE =
  "Customer payment is required before further order processing. Payment must be completed first.";

export function getPrimaryOrderAction(order: {
  status: OrderStatus;
  type: OrderType;
  paymentStatus?: string;
  vendor?: Vendor;
}): PrimaryOrderActionConfig | null {
  const terminal = isTerminalStatus(order.status);
  if (terminal) return null;

  const paymentCompleted = order.paymentStatus === "successful";
  const needsPayment =
    (order.status === "placed" || order.status === "confirmed") &&
    !paymentCompleted;
  const autoAccept = order.vendor?.settings?.orderOptions?.autoAccept ?? false;

  // Placed + manual accept: show Accept Order
  if (order.status === "placed" && !autoAccept) {
    return {
      label: "Accept Order",
      actionId: "accept",
      icon: "check-circle",
      nextStatus: "confirmed",
      showPaymentAlert: false,
      showDriverAlert: false,
    };
  }

  // Placed (autoAccept) or Confirmed: payment required — show alert on tap
  if (needsPayment) {
    return {
      label: "Awaiting Customer Payment",
      actionId: "pay_confirmed_order",
      icon: "credit-card",
      showPaymentAlert: true,
      showDriverAlert: false,
      disabled: false,
    };
  }

  // Delivery: ready / assigned / picked_up — driver must advance; show Awaiting Driver
  if (isWaitingForDriverAction(order.type, order.status)) {
    return {
      label: "Driver is on the way",
      actionId: "awaiting_driver",
      icon: "truck",
      showPaymentAlert: false,
      showDriverAlert: true,
      disabled: false,
    };
  }

  // Paid → Start Preparing
  if (order.status === "paid") {
    return {
      label: "Start Preparing",
      actionId: "start_preparing",
      icon: "play-circle",
      nextStatus: "preparing",
      showPaymentAlert: false,
      showDriverAlert: false,
    };
  }

  // Preparing → Mark Ready
  if (order.status === "preparing") {
    return {
      label: "Mark as Ready",
      actionId: "mark_ready",
      icon: "check-circle",
      nextStatus: "ready",
      showPaymentAlert: false,
      showDriverAlert: false,
    };
  }

  // Ready → PICKED UP (order type is pickup)
  if (order.status === "ready" && order.type === "pickup") {
    return {
      label: "Order Picked Up",
      actionId: "update_status",
      icon: "arrow-up-circle",
      nextStatus: "picked_up",
      showPaymentAlert: false,
      showDriverAlert: false,
    };
  }

  // Ready → Served (order type is dine_in)
  if (order.status === "ready" && order.type === "dine_in") {
    return {
      label: "Order Served to Table",
      actionId: "update_status",
      icon: "coffee",
      nextStatus: "served",
      showPaymentAlert: false,
      showDriverAlert: false,
    };
  }

  // PICKED UP → COMPLETED (pickup order)
  // if (order.status === "picked_up" && order.type === "pickup") {
  //   return {
  //     label: "Complete Order",
  //     actionId: "complete_order",
  //     icon: "check-square",
  //     nextStatus: "completed",
  //     showPaymentAlert: false,
  //     showDriverAlert: false,
  //   };
  // }

  // Served → COMPLETED (dine-in order)
  // if (order.status === "served" && order.type === "dine_in") {
  //   return {
  //     label: "Complete Order",
  //     actionId: "complete_order",
  //     icon: "check-square",
  //     nextStatus: "completed",
  //     showPaymentAlert: false,
  //     showDriverAlert: false,
  //   };
  // }

  // No vendor action (e.g. other statuses advanced by driver/system) — hide primary CTA
  return null;
}

export function getPaymentRequiredAlertMessage(): string {
  return PAYMENT_REQUIRED_MESSAGE;
}

const DRIVER_REQUIRED_MESSAGE =
  "This step is completed by the driver. You'll be notified when the delivery status is updated.";

export function getDriverRequiredAlertMessage(): string {
  return DRIVER_REQUIRED_MESSAGE;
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

// Helper to open external links/calls on mobile
export const openPhone = (number?: string) => {
  if (!number) return;
  const url = `tel:${number}`;
  Linking.openURL(url).catch(() => { });
};
