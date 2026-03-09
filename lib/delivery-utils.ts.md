import type { DeliveryStatus, DeliveryType } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";

export interface DeliveryStatusConfig {
  icon: keyof typeof Feather.glyphMap;
  color: string;
  bgColor: string;
  label: string;
  shortLabel: string;
}

const STATUS_MAP: Record<DeliveryStatus, DeliveryStatusConfig> = {
  pending: { icon: "clock", color: "#F59E0B", bgColor: "#FEF3C7", label: "Pending", shortLabel: "Pending" },
  confirmed: { icon: "check-circle", color: "#22C55E", bgColor: "#DCFCE7", label: "Confirmed", shortLabel: "Confirmed" },
  assigned: { icon: "user-check", color: "#8B5CF6", bgColor: "#EDE9FE", label: "Assigned", shortLabel: "Assigned" },
  accepted: { icon: "check", color: "#06B6D4", bgColor: "#CFFAFE", label: "Accepted", shortLabel: "Accepted" },
  enroute_to_pickup: { icon: "navigation", color: "#3B82F6", bgColor: "#DBEAFE", label: "En route to pickup", shortLabel: "To pickup" },
  arrived_at_pickup: { icon: "map-pin", color: "#6366F1", bgColor: "#E0E7FF", label: "At pickup", shortLabel: "At pickup" },
  picked_up: { icon: "package", color: "#6366F1", bgColor: "#E0E7FF", label: "Picked up", shortLabel: "Picked up" },
  in_transit: { icon: "truck", color: "#3B82F6", bgColor: "#DBEAFE", label: "In transit", shortLabel: "In transit" },
  arrived_at_dropoff: { icon: "map-pin", color: "#10B981", bgColor: "#D1FAE5", label: "Arrived", shortLabel: "Arrived" },
  delivered: { icon: "check-circle", color: "#22C55E", bgColor: "#DCFCE7", label: "Delivered", shortLabel: "Delivered" },
  completed: { icon: "check-circle", color: "#059669", bgColor: "#D1FAE5", label: "Completed", shortLabel: "Completed" },
  cancelled: { icon: "x-circle", color: "#6B7280", bgColor: "#F3F4F6", label: "Cancelled", shortLabel: "Cancelled" },
  rejected: { icon: "x-circle", color: "#EF4444", bgColor: "#FEE2E2", label: "Rejected", shortLabel: "Rejected" },
  failed: { icon: "alert-triangle", color: "#EF4444", bgColor: "#FEE2E2", label: "Failed", shortLabel: "Failed" },
  reassigned: { icon: "repeat", color: "#F59E0B", bgColor: "#FEF3C7", label: "Reassigned", shortLabel: "Reassigned" },
  returned_to_vendor: { icon: "corner-down-left", color: "#6B7280", bgColor: "#F3F4F6", label: "Returned", shortLabel: "Returned" },
  rescheduled: { icon: "calendar", color: "#8B5CF6", bgColor: "#EDE9FE", label: "Rescheduled", shortLabel: "Rescheduled" },
  hold: { icon: "pause-circle", color: "#6B7280", bgColor: "#F3F4F6", label: "On hold", shortLabel: "Hold" },
};

const TYPE_LABELS: Record<DeliveryType, string> = {
  standard: "Standard",
  express: "Express",
  scheduled: "Scheduled",
};

export function getDeliveryStatusConfig(status: DeliveryStatus): DeliveryStatusConfig {
  return STATUS_MAP[status] ?? STATUS_MAP.pending;
}

export function getDeliveryTypeLabel(type: DeliveryType): string {
  return TYPE_LABELS[type] ?? type;
}

export function formatDeliveryTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

export function formatDeliveryDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  if (isToday) return "Today";
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined });
}
