import type { Feather } from "@expo/vector-icons";
import { ANotification, NotificationType } from "../types/schema";

// Gmail-like subtitle line (category/source)
export function getNotificationSubtitle(n: ANotification): string {
  const base: Record<NotificationType, string> = {
    order: "Order",
    delivery: "Delivery",
    payment: "Payment",
    vendor: "Vendor",
    system: "System",
    security: "Security",
    support: "Support",
    marketing: "Promotions",
    updates: "Updates",
    account: "Account",
    feedback: "Feedback",
    reminders: "Reminder",
    other: "Notification",
    wallet: "Wallet",
    general: "General",
  };

  // Prefer explicit source cues
  if (n.isSystem) return "Delivo • System";
  if (n.channel === "push") return `Delivo • ${base[n.type]}`;

  // Priority hint (Gmail shows importance cues)
  // if (n.priority === "urgent") return `${base[n.type]} • Urgent`;
  if (n.priority === "high") return `${base[n.type]} • Important`;

  return `Delivo • ${base[n.type]}`;
}

// Notification type configuration
export const NOTIFICATION_TYPE_CONFIG: Record<
  NotificationType,
  {
    icon: keyof typeof Feather.glyphMap;
    color: string;
    bgColor: string;
  }
> = {
  order: {
    icon: "shopping-bag",
    color: "#3B82F6",
    bgColor: "#DBEAFE",
  },
  payment: {
    icon: "credit-card",
    color: "#10B981",
    bgColor: "#D1FAE5",
  },
  delivery: {
    icon: "truck",
    color: "#F97316",
    bgColor: "#FED7AA",
  },
  vendor: {
    icon: "briefcase",
    color: "#8B5CF6",
    bgColor: "#E9D5FF",
  },
  system: {
    icon: "bell",
    color: "#6B7280",
    bgColor: "#F3F4F6",
  },
  security: {
    icon: "shield",
    color: "#EF4444",
    bgColor: "#FEE2E2",
  },
  support: {
    icon: "help-circle",
    color: "#06B6D4",
    bgColor: "#CFFAFE",
  },
  marketing: {
    icon: "speaker",
    color: "#EC4899",
    bgColor: "#FCE7F3",
  },
  updates: {
    icon: "download",
    color: "#6366F1",
    bgColor: "#E0E7FF",
  },
  account: {
    icon: "user",
    color: "#14B8A6",
    bgColor: "#CCFBF1",
  },
  feedback: {
    icon: "message-square",
    color: "#F59E0B",
    bgColor: "#FEF3C7",
  },
  reminders: {
    icon: "clock",
    color: "#8B5CF6",
    bgColor: "#E9D5FF",
  },
  other: {
    icon: "info",
    color: "#6B7280",
    bgColor: "#F3F4F6",
  },
  wallet: {
    icon: "dollar-sign",
    color: "#14B8A6",
    bgColor: "#CCFBF1",
  },
  general: {
    icon: "bell",
    color: "#6B7280",
    bgColor: "#F3F4F6",
  },
};

// Priority configuration
export const PRIORITY_CONFIG: Record<
  "low" | "medium" | "high" | "urgent",
  { color: string; bgColor: string; label: string }
> = {
  low: { color: "#6B7280", bgColor: "#F3F4F6", label: "Low" },
  medium: { color: "#3B82F6", bgColor: "#DBEAFE", label: "Medium" },
  high: { color: "#F59E0B", bgColor: "#FEF3C7", label: "High" },
  urgent: { color: "#EF4444", bgColor: "#FEE2E2", label: "Urgent" },
};

// ============================================================================
// NOTIFICATION CATEGORIES
// ============================================================================
/** Mirrors mkp-backend NotificationCategory enum values. */
export const NOTIFICATION_CATEGORIES = {
  order_update: "order_update",
  delivery_update: "delivery_update",
  delivery_request: "delivery_request",
  earnings_update: "earnings_update",
  inventory: "inventory",
} as const;

export type NotificationCategoryId =
  (typeof NOTIFICATION_CATEGORIES)[keyof typeof NOTIFICATION_CATEGORIES];

const CATEGORY_VALUES = new Set<string>(Object.values(NOTIFICATION_CATEGORIES));

function isNotificationCategoryId(
  value: string,
): value is NotificationCategoryId {
  return CATEGORY_VALUES.has(value);
}

/**
 * Resolves notification category — explicit data.categoryId wins, else defaults
 * from notification.type (aligned with backend getChannels category leg).
 */
export function getNotificationCategory(
  notification: ANotification,
): NotificationCategoryId | undefined {
  const explicit = notification.data?.categoryId;
  if (typeof explicit === "string" && isNotificationCategoryId(explicit)) {
    return explicit;
  }

  switch (notification.type) {
    case "order":
      return NOTIFICATION_CATEGORIES.order_update;
    case "delivery":
      return NOTIFICATION_CATEGORIES.delivery_update;
    case "wallet":
      return NOTIFICATION_CATEGORIES.earnings_update;
    default:
      return undefined;
  }
}

export interface NotificationContext {
  deliveryId?: string;
  orderId?: string;
  ticketId?: string;
  event?: string;
  earnings?: number;
}

/** Typed read of common notification.data fields (no type inference from data). */
export function parseNotificationContext(
  notification: ANotification,
): NotificationContext {
  const data = notification.data ?? {};

  return {
    deliveryId:
      typeof data.deliveryId === "string" ? data.deliveryId : undefined,
    orderId: typeof data.orderId === "string" ? data.orderId : undefined,
    ticketId: typeof data.ticketId === "string" ? data.ticketId : undefined,
    event: typeof data.event === "string" ? data.event : undefined,
    earnings:
      typeof data.earnings === "number"
        ? data.earnings
        : typeof data.earnings === "string"
          ? Number.parseFloat(data.earnings)
          : undefined,
  };
}

// ============================================================================
// NOTIFICATION ACTIONS TYPES
// ============================================================================
export type NotificationActionKind = "navigate" | "handler";

export type NotificationActionVariant = "primary" | "secondary" | "destructive";

export interface NotificationAction {
  id: string;
  label: string;
  kind: NotificationActionKind;
  variant?: NotificationActionVariant;
  icon?: keyof typeof Feather.glyphMap;
  href?: string;
}
