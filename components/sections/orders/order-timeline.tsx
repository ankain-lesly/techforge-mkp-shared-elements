import { Badge } from "@/@package/shared/components/badge";
import AssetPreviewModal from "@/@package/shared/components/modal/asset-preview-modal";
import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import StatusTimelineTrackingModal, { StatusTimelineTrackingData } from "@/@package/shared/components/modal/status-timeline-tracking-modal";
import Avatar from "@/@package/shared/components/ui/avatar";
import Button from "@/@package/shared/components/ui/button";
import {
  StatusTracker
} from "@/@package/shared/components/ui/status-timeline";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import {
  getOrderTrackingFlow,
  getStatusConfig,
  getStatusProgress,
  STATUS_CONFIG
} from "@/@package/shared/lib/order-utils";
import { cn, formatDate, openPhoneNumber } from "@/@package/shared/lib/utils";
import { Order, OrderStatus } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { memo } from "react";
import { TouchableOpacity, View } from "react-native";
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Circle } from 'react-native-svg';

interface OrderStatusTrackerProps {
  order: Order;
  previousStepsCount?: number;
}

export default function OrderTimeline({ order, previousStepsCount }: OrderStatusTrackerProps) {
  const { colors } = useThemeColor();
  const modal = useLeeModal();
  const progressPercentage = getStatusProgress(order.status, order.type);

  const handlePreviewAsset = (url: string, title?: string) => {
    modal.show({
      component: AssetPreviewModal,
      data: { url, title },
    });
  };

  const handleViewFullHistory = () => {
    modal.show<StatusTimelineTrackingData>({
      component: StatusTimelineTrackingModal,
      presentation: "bottomFullScreen",
      data: {
        title: "Order Tracking",
        subtitle: `Order #${order.number}`,
        currentStatus: order.status,
        flow: getOrderTrackingFlow(order),
        statusConfigs: STATUS_CONFIG,
        history: order.statuses as any,
        progress: progressPercentage,
        renderContent: (status: any) => renderStatusContent(status),
      },
    });
  };

  const renderStatusContent = (status: OrderStatus) => {
    // 1. Driver Assigned Content
    if (status === "assigned" && order.delivery?.driver) {
      const driver = order.delivery.driver;
      return (
        <View className="flex-row items-center gap-3 bg-foreground/5 p-3 rounded-2xl border border-foreground/5 mt-2">
          <Avatar uri={driver.logoUrl} size={32} />
          <View className="flex-1">
            <ThemeText className="text-sm font-bold text-foreground">
              {driver.name}
            </ThemeText>
            <ThemeText className="text-[10px] text-foreground-muted">
              Professional Courier assigned
            </ThemeText>
          </View>
          <TouchableOpacity
            onPress={() => openPhoneNumber(driver.phone)}
            className="size-8 rounded-lg bg-primary/10 items-center justify-center"
          >
            <Feather name="phone" size={14} color={colors.primary} />
          </TouchableOpacity>
        </View>
      );
    }

    // 2. Media Upload Cards (Proof of Delivery/Pickup)
    const mediaType = status === "picked_up" ? "delivery_pickup" : status === "delivered" ? "delivery_dropoff" : null;
    const relevantMedia = order.delivery?.media?.filter(m => m.type === mediaType);

    if (relevantMedia && relevantMedia.length > 0) {
      return (
        <View className="flex-row flex-wrap gap-2 mt-3">
          {relevantMedia.map((m, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => handlePreviewAsset(m.path!, `Proof of ${status.replace("_", " ")}`)}
              className="size-16 rounded-xl overflow-hidden border border-foreground/10 bg-foreground/5"
            >
              <Image source={{ uri: m.path }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
              <View className="absolute inset-0 bg-black/10 items-center justify-center">
                <Feather name="maximize-2" size={12} color="white" />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      );
    }

    return null;
  };

  return (
    <View className="py-4 px-4">
      <View className="py-4 px-4 gap-2 bg-card rounded-2xl">

        {/* Order Header with status and progress */}
        <Animated.View entering={FadeInDown.delay(0).duration(400)}>
          <OrderHeader order={order} />
        </Animated.View>

        <View className="px-2">
          <StatusTracker<OrderStatus>
            title="Order Progress"
            subtitle="Track your order status"
            currentStatus={order.status}
            flow={getOrderTrackingFlow(order)}
            statusConfigs={STATUS_CONFIG}
            history={order.statuses}
            previousStepsCount={previousStepsCount}
            progress={progressPercentage}
            // renderIcon={(status) => {
            //   if (status === "completed") return <TimelineCompletedIcon />;
            //   return undefined;
            // }}
            renderContent={(status) => renderStatusContent(status)}
          >
            {/* Additional Info Cards */}
            <View className="gap-3">
              <Button
                text="View Full History"
                variant="outline"
                size="sm"
                onPress={handleViewFullHistory}
                className="mt-2 border-primary/20"
                textClassName="text-primary font-bold"
                rightIcon="chevron-right"
              />
            </View>
          </StatusTracker>
        </View>
      </View>
    </View>

  );
}

interface OrderHeaderProps {
  order: Order;
}

/**
 * Order Header Component
 *
 * Displays:
 * - Order number with status badge
 * - Order type icon
 * - Progress indicator (circular)
 * - Last updated time
 */
export const OrderHeader = memo(({ order }: OrderHeaderProps) => {
  const { colors } = useThemeColor();
  const statusConfig = getStatusConfig(order.status);
  const progress = getStatusProgress(order.status, order.type);

  // const timeline = getOrderTimelineSteps(order);
  // const { steps: timelineSteps, currentStepIndex, totalSteps } = timeline;
  // const currentStep = currentStepIndex + 1;


  // Calculate circular progress
  // const circumference = 2 * Math.PI * 28; // radius = 28
  // const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <View className="bg-background rounded-2xl border border-border p-4">
      <View className="flex-row items-center justify-between mb-2">
        {/* Left: Order info */}
        <View className="flex-1">
          {/* Order number and status */}
          <View className="flex-row items-center gap-2 mb-1">
            <ThemeText className="text-foreground font-bold fx__nt-raleway-bold text-lg">
              Order #{order.number}
            </ThemeText>
            <Badge
              style={{
                color: statusConfig.color,
                backgroundColor: statusConfig.bgColor,
              }}
              className={cn(
                "text-xs font-bold ml-1 uppercase tracking-tighter",

              )}>
              {statusConfig.label}
            </Badge>
          </View>

          {/* Last updated */}
          <ThemeText className="text-foreground-primary text-xs">
            Last updated {formatDate(order.updatedAt)}
          </ThemeText>
        </View>

        {/* Right: Progress circle */}
        <OrderProgressCircle
          progress={progress}
          color={statusConfig.color}
        />
      </View>

      {/* Customer Note */}
      {order.customerNote && (
        <View className="pt-3 border-t border-border">
          <View className="flex-row items-start gap-3">
            <View className="w-9 h-9 rounded-full bg-primary/10 items-center justify-center">
              <Feather name="message-square" size={16} color={colors.primary} />
            </View>
            <View className="flex-1">
              <ThemeText className="text-foreground-primary text-base font-semibold mb-1">
                Customer Note
              </ThemeText>
              <ThemeText className="text-foreground text-sm">
                {order.customerNote}
              </ThemeText>
            </View>
          </View>
        </View>
      )}
      {/* 
      <View className="flex-row justify-between items-center mb-6">
        <View className="flex-row items-center gap-4">
          <ThemeText className="text-foreground text-base font-bold tracking-tight">Order Progress</ThemeText>

          {totalSteps > 0 && (
            <ThemeText className="text-primary text-xs font-bold">Step {currentStep} of {totalSteps}</ThemeText>
          )}
        </View>

        <Button text="History" variant="secondary" size="sm" />
      </View> */}
    </View>
  );
});


interface ProgressCircleProps {
  progress: number; // 0 to 100
  color: string;
  size?: number;
  strokeWidth?: number;
}

export const OrderProgressCircle = ({
  progress,
  color,
  size = 56, // w-14 h-14 = 56px
  strokeWidth = 4
}: ProgressCircleProps) => {


  // Pulse animation for active orders
  const pulseValue = useSharedValue(1);

  React.useEffect(() => {
    if (progress < 100) {
      pulseValue.value = withRepeat(
        withTiming(1.1, { duration: 1000 }),
        -1,
        true,
      );
    }
  }, [progress, pulseValue]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseValue.value }],
  }));

  // 1. Math for the circle path
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  // 2. Calculate the offset (how much of the "gap" to show)
  // If progress is 75%, we show 25% gap.
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <Animated.View
      style={progress < 100 ? pulseStyle : undefined}
      className="items-center justify-center">
      <View style={{ width: size, height: size }} className="items-center justify-center relative">
        <Svg
          width={size}
          height={size}
          style={{ transform: [{ rotate: '-90deg' }] }} // Start from the top
          className="absolute"
        >
          {/* Background Circle (Track) */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="transparent"
            opacity={0.15} // Light track background
          />

          {/* Foreground Circle (Progress) */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round" // Rounded edges for modern feel
          />
        </Svg>

        {/* Center Percentage Text */}
        <ThemeText
          className="font-bold text-sm absolute"
          style={{ color }}
        >
          {progress}%
        </ThemeText>
      </View>
    </Animated.View>
  );
};

OrderHeader.displayName = "OrderHeader";

