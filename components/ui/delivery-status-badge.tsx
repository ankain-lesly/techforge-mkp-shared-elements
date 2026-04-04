import { cn } from "@/@package/shared/lib/utils";
import { Text, View } from "react-native";
import {
  getDeliveryStatusColorClasses,
  getDeliveryStatusConfig,
} from "../../lib/delivery-utils";
import { DeliveryStatus } from "../../types/schema";
import { RenderIcon } from "./render-icon";

interface DeliveryStatusBadgeProps {
  status: DeliveryStatus;
  showIcon?: boolean;
  showProgress?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function DeliveryStatusBadge({
  status,
  showIcon = true,
  showProgress = false,
  size = "sm",
  className = "",
}: DeliveryStatusBadgeProps) {
  const config = getDeliveryStatusConfig(status);
  const colorClasses = getDeliveryStatusColorClasses(status);
  const display = getDeliveryStatusConfig(status);

  const sizeClasses = {
    sm: "px-3 py-1 text-xs",
    md: "px-4 py-1.5 text-sm",
    lg: "px-4 py-2 text-base",
  };
  const textSizeClasses = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  };

  const iconSize = size === "sm" ? 12 : size === "md" ? 16 : 20;

  // const getIconColor = (colorClass: string) => {
  //   // Map Tailwind color classes to actual color values
  //   const colorMap: Record<string, string> = {
  //     "text-amber-500": "#f59e0b",
  //     "text-green-500": "#10b981",
  //     "text-green-600": "#059669",
  //     "text-purple-500": "#8b5cf6",
  //     "text-emerald-500": "#10b981",
  //     "text-blue-500": "#3b82f6",
  //     "text-indigo-500": "#6366f1",
  //     "text-orange-500": "#f97316",
  //     "text-cyan-500": "#06b6d4",
  //     "text-teal-500": "#14b8a6",
  //     "text-red-500": "#ef4444",
  //     "text-yellow-500": "#eab308",
  //     "text-gray-500": "#6b7280",
  //   };
  //   return colorMap[colorClass] || "#6b7280";
  // };

  return (
    <View
      className={cn(
        `flex-row items-center rounded-full ${colorClasses.background} ${sizeClasses[size]}`,
        className,
      )}>
      {showIcon && (
        <View className="mr-1.5">
          <RenderIcon
            icon={config.icon}
            color={config.color}
            iconFamily={config.iconFamily}
            size={iconSize}
          />
        </View>
      )}
      <Text
        className={cn(
          `font-medium ${colorClasses.text}`,
          textSizeClasses[size],
        )}>
        {display.label}
      </Text>
      {showProgress && (
        <Text className={`ml-2 text-xs ${colorClasses.text} opacity-70`}>
          {display.progress}%
        </Text>
      )}
    </View>
  );
}

// Example usage component
export function DeliveryStatusExample() {
  const exampleStatuses: DeliveryStatus[] = [
    "pending",
    "assigned",
    "accepted",
    "enroute_to_pickup",
    "arrived_at_pickup",
    "picked_up",
    "in_transit",
    "arrived_at_dropoff",
    "delivered",
    "cancelled",
    "rejected",
  ];

  return (
    <View className="p-4 space-y-3">
      <Text className="text-lg font-bold mb-4">Delivery Status Examples</Text>
      {exampleStatuses.map((status) => (
        <View key={status} className="flex-row items-center justify-between">
          <Text className="text-sm text-gray-600 w-32">{status}</Text>
          <DeliveryStatusBadge
            status={status}
            showIcon={true}
            showProgress={true}
            size="md"
          />
        </View>
      ))}
    </View>
  );
}

export const DeliveryIcon = RenderIcon;
