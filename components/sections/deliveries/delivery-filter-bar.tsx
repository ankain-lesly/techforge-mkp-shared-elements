import { DropdownFilterButton } from "@/@package/shared/components/modal/filter-modal-wrapper-modal";
import {
  ALL_VALUE,
  buildOptions,
  OptionsProps,
} from "@/@package/shared/lib/utils";
import { DeliveryStatus } from "@/@package/shared/types/schema";
import React from "react";
import { ScrollView, View } from "react-native";

export type DeliveryDateRangeKey =
  | "today"
  | "yesterday"
  | "last_7_days"
  | "last_30_days"
  | "custom";

export const PRICE_RANGE_OPTIONS = [
  { label: "Any Price", value: undefined },
  { label: "Under 500 XAF", value: { lte: 500 } },
  { label: "Under 1,000 XAF", value: { lte: 1000 } },
  {
    label: "1,000 - 2,000 XAF",
    value: { gte: 1000, lte: 2000 },
  },
  { label: "Over 2,000 XAF", value: { gte: 2000 } },
];

interface DeliveryFilterBarProps {
  status?: DeliveryStatus;
  onStatusChange?: (key?: DeliveryStatus) => void;
  statusStats: Record<DeliveryStatus, number>;
  priceRange?: Record<string, any>;
  onPriceRangeChange?: (range?: Record<string, any>) => void;
  dateRange?: DeliveryDateRangeKey;
  onDateRangeChange?: (range: DeliveryDateRangeKey) => void;
}

// const STATUS_OPTIONS: { label: string; value: DeliveryStatus }[] = [
//   { label: "Pending", value: "pending" },
//   { label: "Confirmed", value: "confirmed" },
//   { label: "Assigned", value: "assigned" },
//   { label: "Accepted", value: "accepted" },
//   { label: "Enroute to pickup", value: "enroute_to_pickup" },
//   { label: "Arrived at pickup", value: "arrived_at_pickup" },
//   { label: "Picked up", value: "picked_up" },
//   { label: "In transit", value: "in_transit" },
//   { label: "Arrived at dropoff", value: "arrived_at_dropoff" },
//   { label: "Delivered", value: "delivered" },
//   { label: "Completed", value: "completed" },
//   { label: "Rejected", value: "rejected" },
//   { label: "Failed", value: "failed" },
//   { label: "Reassigned", value: "reassigned" },
//   { label: "Returned to vendor", value: "returned_to_vendor" },
//   { label: "Rescheduled", value: "rescheduled" },
//   { label: "Hold", value: "hold" },
//   { label: "Issues", value: "cancelled" },
// ];

export const parseDateRange = (dateRange?: DeliveryDateRangeKey) => {
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(now);
  todayEnd.setHours(23, 59, 59, 999);

  switch (dateRange) {
    case "today":
      return {
        startDate: todayStart.toISOString().split("T")[0], // format: 2026-03-07
        endDate: todayEnd.toISOString().split("T")[0],
      };
    case "yesterday": {
      const yStart = new Date(todayStart);
      yStart.setDate(yStart.getDate() - 1);
      const yEnd = new Date(todayEnd);
      yEnd.setDate(yEnd.getDate() - 1);
      return {
        startDate: yStart.toISOString().split("T")[0],
        endDate: yEnd.toISOString().split("T")[0],
      };
    }
    case "last_7_days": {
      const s = new Date(todayStart);
      s.setDate(s.getDate() - 6);
      return {
        startDate: s.toISOString().split("T")[0],
        endDate: todayEnd.toISOString().split("T")[0],
      };
    }
    case "last_30_days": {
      const s = new Date(todayStart);
      s.setDate(s.getDate() - 29);
      return {
        startDate: s.toISOString().split("T")[0],
        endDate: todayEnd.toISOString().split("T")[0],
      };
    }
    case "custom":
    default:
      return { startDate: undefined, endDate: undefined };
  }
};
const DATE_RANGE_OPTIONS: OptionsProps<DeliveryDateRangeKey>[] = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "Last 7 Days", value: "last_7_days" },
  { label: "Last 30 Days", value: "last_30_days" },
  { label: "Custom Range", value: "custom" },
];

export function DeliveryFilterBar({
  status,
  onStatusChange,
  statusStats,
  priceRange,
  onPriceRangeChange,
  dateRange,
  onDateRangeChange,
}: DeliveryFilterBarProps) {
  const statusOptions = buildOptions({
    allLabel: "All Status",
    stats: statusStats,
    showAllLabel: true,
  });
  const dateOptions = buildOptions({
    allLabel: "All Time",
    options: DATE_RANGE_OPTIONS,
    showAllLabel: true,
  });

  return (
    <View className="bg-card flex-row gap-2 px-4">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-1.5 py-2">
        <DropdownFilterButton
          label="Status"
          value={status}
          options={statusOptions}
          onSelect={(value) =>
            onStatusChange?.(value === ALL_VALUE ? undefined : value)
          }
        />
        <DropdownFilterButton
          label="Price Range"
          value={priceRange ?? ALL_VALUE}
          options={PRICE_RANGE_OPTIONS}
          onSelect={(value) =>
            onPriceRangeChange?.(value === ALL_VALUE ? undefined : value)
          }
        />
        <DropdownFilterButton
          label="Date Range"
          value={dateRange}
          options={dateOptions}
          onSelect={(value) =>
            onDateRangeChange?.(value === ALL_VALUE ? undefined : value)
          }
        />
      </ScrollView>
    </View>
  );
}
