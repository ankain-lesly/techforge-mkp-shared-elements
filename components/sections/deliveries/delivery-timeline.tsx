import AssetPreviewModal from "@/@package/shared/components/modal/asset-preview-modal";
import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import StatusTimelineTrackingModal, {
  StatusTimelineTrackingData,
} from "@/@package/shared/components/modal/status-timeline-tracking-modal";
import Avatar from "@/@package/shared/components/ui/avatar";
import Button from "@/@package/shared/components/ui/button";
import { DeliveryStatusBadge } from "@/@package/shared/components/ui/delivery-status-badge";
import { MediaPreviewCard } from "@/@package/shared/components/ui/media-preview-card";
import {
  StatusTracker,
  TimelineCompletedIcon,
} from "@/@package/shared/components/ui/status-timeline";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { ThemeColorsMap } from "@/@package/shared/constants/colors";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import {
  DELIVERY_STATUS_CONFIG,
  getDeliveryFullTrackingFlow,
  getDeliveryStatusProgress,
  getDeliveryTrackingFlow,
} from "@/@package/shared/lib/delivery-utils";
import { cn, formatDate, openPhoneNumber } from "@/@package/shared/lib/utils";
import {
  Delivery,
  DeliveryStatus,
  Order,
} from "@/@package/shared/types/schema";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import React, { memo } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { OrderProgressCircle } from "../orders/order-timeline";

interface DeliveryStatusTrackingProps {
  delivery?: Omit<Delivery, "order">;
  order?: Order;
  previousStepsCount?: number | null;
  showButton?: boolean;
  fullFlow?: boolean;
}

interface AssignedCourierCardProps {
  logoUrl: string;
  name: string;
  phone: string;
}
const AssignedCourierCard = ({
  logoUrl,
  name,
  phone,
}: AssignedCourierCardProps) => (
  <View className="flex-row items-center gap-3 bg-foreground/5 p-2 rounded-2xl border border-foreground/5 mt-2">
    <Avatar uri={logoUrl} size={32} />
    <View className="flex-1">
      <ThemeText className="text-xs font-bold text-foreground">
        {name}
      </ThemeText>
      <ThemeText className="text-[9px] text-foreground-muted">
        Driver assigned to shipment
      </ThemeText>
    </View>
    <TouchableOpacity
      onPress={() => openPhoneNumber(phone)}
      className="size-8 rounded-lg bg-primary/10 items-center justify-center">
      <Feather name="phone" size={14} color={"grey"} />
    </TouchableOpacity>
  </View>
);

export function DeliveryStatusTracking({
  delivery,
  previousStepsCount = 0,
  showButton = true,
  fullFlow = false,
}: DeliveryStatusTrackingProps) {
  const { colors } = useThemeColor();
  const modal = useLeeModal();

  if (!delivery) return null;

  const progressPercentage = getDeliveryStatusProgress(delivery.status);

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
        title: "Delivery Tracking",
        subtitle: "Tracking order delivery progress",
        // subtitle: `Order #${delivery.order?.number || delivery.orderId}`,
        currentStatus: delivery.status,
        flow: getDeliveryFullTrackingFlow(delivery),
        statusConfigs: DELIVERY_STATUS_CONFIG as any,
        history: delivery.history as any,
        progress: progressPercentage,
        renderContent: (status) =>
          renderStatusContent(status as DeliveryStatus),
      },
    });
  };

  const renderStatusIcon = (
    status: DeliveryStatus,
    isCompleted: boolean,
    isCurrent: boolean,
  ) => {
    if (status === "completed") return <TimelineCompletedIcon />;
    const config = DELIVERY_STATUS_CONFIG[status];
    if (config?.featherIcon)
      return (
        <Feather
          name={config.featherIcon}
          size={18}
          color={isCompleted || isCurrent ? "white" : colors.foregroundMuted}
        />
      );
    if (config?.materialIcon)
      return (
        <MaterialIcons
          name={config.materialIcon as any}
          size={20}
          color={isCompleted || isCurrent ? "white" : colors.foregroundMuted}
        />
      );
    return undefined;
  };

  const renderStatusContent = (status: DeliveryStatus) => {
    const statusHistory = delivery.history?.filter((s) => s.status === status);
    const components = [];

    // 1. Driver assigned info
    if (status === "assigned") {
      if (delivery.driver) {
        components.push(
          <AssignedCourierCard
            key="driver"
            logoUrl={delivery.driver.logoUrl}
            name={delivery.driver.name}
            phone={delivery.driver.phone}
          />,
        );
      } else if (delivery.vendor) {
        components.push(
          <AssignedCourierCard
            key="vendor"
            logoUrl={delivery.vendor.logoUrl}
            name={delivery.vendor.name}
            phone={delivery.vendor.phone}
          />,
        );
      }
    }

    // 2. Proof of delivery/pickup media
    const mediaType =
      status === "picked_up"
        ? "delivery_pickup"
        : status === "delivered"
          ? "delivery_dropoff"
          : null;
    const relevantMedia = delivery.media?.filter((m) => m.type === mediaType);

    if (relevantMedia && relevantMedia.length > 0) {
      components.push(
        <View key="media" className="gap-2 mt-2">
          {relevantMedia.map((m, i) => (
            <MediaPreviewCard
              key={i}
              path={m.path!}
              label={`Proof of ${status.replace("_", " ")}`}
              onPress={() =>
                handlePreviewAsset(
                  m.path!,
                  `Proof of ${status.replace("_", " ")}`,
                )
              }
            />
          ))}
        </View>,
      );
    }

    // 3. Status History Notes
    if (statusHistory && statusHistory.length > 0) {
      const notes = statusHistory
        .map((item, idx) => {
          if (!item.notes) return null;
          const isIssue = (item as any).isIssue;
          return (
            <View
              key={item.id || idx}
              className={cn(
                "px-3 py-2 rounded-lg",
                isIssue ? "bg-destructive/10" : "bg-foreground/5",
              )}>
              <ThemeText
                className={cn(
                  "text-[10px]",
                  isIssue ? "text-destructive" : "text-foreground-muted",
                )}>
                {new Date(item.timestamp).toLocaleString()}
              </ThemeText>
              <ThemeText
                className={cn(
                  "text-xs mt-1 italic",
                  isIssue ? "text-destructive font-medium" : "text-foreground",
                )}>
                {item.notes}
              </ThemeText>
            </View>
          );
        })
        .filter(Boolean);

      if (notes.length > 0) {
        components.push(
          <View key="notes" className="gap-2 mt-2">
            {notes}
          </View>,
        );
      }
    }

    if (components.length === 0) return null;

    return <View className="gap-2">{components}</View>;
  };

  return (
    <StatusTracker<DeliveryStatus>
      title="Delivery Progress"
      subtitle="Track your delivery status"
      currentStatus={delivery.status}
      flow={
        fullFlow
          ? getDeliveryFullTrackingFlow(delivery)
          : getDeliveryTrackingFlow(delivery)
      }
      statusConfigs={DELIVERY_STATUS_CONFIG}
      history={delivery.history}
      previousStepsCount={previousStepsCount ?? undefined}
      progress={progressPercentage}
      renderIcon={(status, isCompleted, isCurrent) =>
        renderStatusIcon(status, isCompleted, isCurrent)
      }
      renderContent={(status) => renderStatusContent(status)}>
      {/* Additional Info Cards */}
      <View className="mt-4 gap-3">
        {/* {delivery.order?.code && (
          <View className="p-4 bg-foreground/5 rounded-2xl border border-foreground/5">
            <View className="flex-row items-center mb-1">
              <Feather name="hash" size={14} color={colors.foregroundMuted} className="mr-2" />
              <ThemeText className="text-xs font-bold text-foreground-muted uppercase tracking-wider">Tracking Number</ThemeText>
            </View>
            <ThemeText className="text-lg font-bold font-mono text-foreground">{delivery.order.code}</ThemeText>
          </View>
        )} */}

        {showButton && (
          <Button
            text="Full Tracking Details"
            variant="outline"
            size="sm"
            onPress={handleViewFullHistory}
            className="mt-2 border-primary/20"
            textClassName="text-primary font-bold"
            rightIcon="chevron-right"
          />
        )}
      </View>
    </StatusTracker>
  );
}

function PickupCodeCard({ order }: { order: Order }) {
  const { colors } = useThemeColor();

  if (order.type !== "delivery" || !order.pickupCode) return null;

  const handleCopy = async () => {
    await Clipboard.setStringAsync(order.pickupCode!);
  };

  return (
    <View className="mb-4 p-5 bg-primary/10 rounded-3xl border border-primary/20">
      <View className="flex-row items-start justify-between gap-3 mb-3">
        <View className="flex-1">
          <ThemeText className="text-sm font-bold text-foreground">
            Pickup Code
          </ThemeText>
          <ThemeText className="text-xs text-foreground-muted mt-1">
            Write this code on the package for driver verification
          </ThemeText>
        </View>
        <TouchableOpacity
          onPress={handleCopy}
          className="size-9 rounded-xl bg-primary/15 items-center justify-center">
          <Feather name="copy" size={16} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View className="flex-row items-center gap-2">
        {order.pickupCode.split("").map((digit, index) => (
          <View
            key={`${digit}-${index}`}
            className="flex-1 py-3 rounded-xl border border-border bg-background items-center">
            <ThemeText className="text-xl font-bold text-foreground">
              {digit}
            </ThemeText>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function DeliveryTimeline({
  delivery,
  order,
  previousStepsCount,
  fullFlow,
  showButton,
}: DeliveryStatusTrackingProps) {
  const { colors } = useThemeColor();

  if (!delivery) return null;

  // const currentStep = currentStepIndex + 1;

  const currentStatus = delivery?.status || "pending";

  const progress = getDeliveryStatusProgress(currentStatus);

  return (
    <View className="px-6">
      {order ? <PickupCodeCard order={order} /> : null}
      <View className="p-4 bg-card rounded-2xl">
        <View className="flex-row justify-between items-center mb-6">
          <View className="">
            <View className="flex-row items-center gap-4">
              <Text className="text-foreground text-lg font-bold tracking-tight">
                Delivery Progress
              </Text>
              <View className="flex-row items-center gap-2">
                <DeliveryStatusBadge status={currentStatus} />
                {/* <Text className="text-foreground-muted text-xs">
               |
              </Text> */}
                {/* <Text className="text-foreground-muted text-xs font-bold">
                {getDeliveryStatusProgress(currentStatus)}%
              </Text> */}
              </View>
              {/* {totalSteps > 0 && (
                <Text className="text-primary text-xs font-bold">Step {currentStep} of {totalSteps}</Text>
              )} */}
            </View>

            {/* Last updated */}
            <ThemeText className="text-foreground-primary text-xs">
              Last updated{" "}
              {formatDate(delivery.updatedAt || delivery.createdAt)}
            </ThemeText>
          </View>

          {/* <Button text="View Map" variant="secondary" size="sm" /> */}
          <OrderProgressCircle progress={progress} color={colors.secondary} />
        </View>

        <View className="p-2">
          <DeliveryStatusTracking
            delivery={delivery}
            fullFlow={fullFlow}
            showButton={showButton}
            previousStepsCount={previousStepsCount}
          />
        </View>
      </View>
    </View>
  );
}

/* Helper Sub-components */

const TabButton = ({
  label,
  active,
  onPress,
  colors,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  colors: ThemeColorsMap;
}) => (
  <TouchableOpacity
    onPress={onPress}
    className={`flex-1 py-2 rounded-lg items-center ${active ? "bg-card shadow-sm" : ""}`}>
    <Text
      className={`text-xs font-bold ${active ? "text-primary" : "text-foreground-muted"}`}>
      {label}
    </Text>
  </TouchableOpacity>
);

const CompactInfoRow = ({
  icon,
  label,
  value,
  colors,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
  colors: ThemeColorsMap;
}) => (
  <View className="flex-row items-center justify-between">
    <View className="flex-row items-center" style={{ gap: 8 }}>
      <Feather name={icon} size={14} color={colors.primary} />
      <Text className="text-xs text-foreground-muted">{label}</Text>
    </View>
    <Text
      className="text-xs font-bold text-foreground flex-1 text-right ml-4"
      numberOfLines={1}>
      {value}
    </Text>
  </View>
);

const SectionHeader = ({
  icon,
  title,
  colors,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  title: string;
  colors: ThemeColorsMap;
}) => (
  <View className="flex-row items-center" style={{ gap: 8 }}>
    <MaterialIcons name={icon} size={18} color={colors.primary} />
    <Text className="text-foreground text-base font-bold tracking-tight">
      {title}
    </Text>
  </View>
);

const DeliveryInfoRow = ({
  icon,
  label,
  value,
  colors,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
  colors: ThemeColorsMap;
}) => (
  <View className="flex-row items-start" style={{ gap: 10 }}>
    <Feather
      name={icon}
      size={16}
      color={colors.foregroundMuted}
      style={{ marginTop: 2 }}
    />
    <View className="flex-1">
      <Text className="text-foreground-muted text-xs font-medium">{label}</Text>
      <Text
        className="text-foreground text-sm font-medium mt-0.5"
        numberOfLines={3}>
        {value}
      </Text>
    </View>
  </View>
);

interface InfoRowProps {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
  multiline?: boolean;
}

export const InfoRow = memo(
  ({ icon, label, value, multiline }: InfoRowProps) => {
    const { colors } = useThemeColor();

    return (
      <View className="flex-row items-start gap-3">
        <View className="w-9 h-9 rounded-full bg-background-primary items-center justify-center">
          <Feather name={icon} size={16} color={colors.foregroundPrimary} />
        </View>
        <View className="flex-1">
          <ThemeText className="text-foreground-primary text-xs">
            {label}
          </ThemeText>
          <ThemeText
            className="text-foreground font-semibold fx__nt-raleway-semibold text-sm"
            numberOfLines={multiline ? undefined : 1}>
            {value}
          </ThemeText>
        </View>
      </View>
    );
  },
);

InfoRow.displayName = "InfoRow";

// /**

//         <View className="p-4">
//           {activeTab === 'status' ? (
//             /* --- STATUS TAB --- */
//             <View>
//               {/* Vertical Progress Mini-Timeline */}
//               <View>
//                 {getDeliveryFlow().map((status, idx) => {
//                   const config = getDeliveryStatusConfig(status);
//                   const completed = isDeliveryStatusCompleted(status, currentStatus);
//                   const isCurrent = status === currentStatus;
//                   const isLast = idx === getDeliveryFlow().length - 1;

//                   return (
//                     <View key={status} className="flex-row">
//                       <View className="items-center mr-3">
//                         <View
//                           className={`w-5 h-5 rounded-full items-center justify-center z-10 ${completed ? 'bg-success' : isCurrent ? 'bg-primary' : 'bg-border'}`}
//                         >
//                           <MaterialIcons
//                             name={completed ? "check" : isCurrent ? "sync" : "radio-button-unchecked"}
//                             size={12}
//                             color="#fff"
//                           />
//                         </View>
//                         {!isLast && <View className={`w-0.5 h-6 ${completed ? 'bg-success' : 'bg-border'}`} />}
//                       </View>
//                       <View className="flex-1 pb-4">
//                         <Text className={`text-xs font-bold ${isCurrent ? 'text-foreground' : 'text-foreground-muted'}`}>
//                           {config.label}
//                         </Text>
//                       </View>
//                     </View>
//                   );
//                 })}
//               </View>
//             </View>
//           ) : (
//             /* --- LOGISTICS TAB --- */
//             <View className="px-2 py-4 gap-4" >
//               {/* Delivery-specific info */}
//               <InfoRow
//                 icon="layers"
//                 label="Delivery Type"
//                 value={getDeliveryTypeLabel(delivery?.type)}
//               />
//               {/* Delivery Date */}
//               <InfoRow
//                 icon="truck"
//                 label="Delivery Date"
//                 value={
//                   deliveryInfo.deliveryDate
//                     ? formatDate(deliveryInfo.deliveryDate)
//                     : "To be determined"
//                 }
//               />

//               {delivery.instructions && (
//                 <InfoRow
//                   icon="message-circle"
//                   label="Delivery Instructions"
//                   value={delivery.instructions}
//                   multiline
//                 />
//               )}

//               {/* Shipping Address */}
//               <InfoRow
//                 icon="map-pin"
//                 label="Delivery Address"
//                 value={deliveryInfo.address}
//                 multiline
//               />

//               <InfoRow
//                 icon="divide-circle"
//                 label="Delivery Fee"
//                 value={`XAF ${delivery?.deliveryFee}`}
//               />

//               {delivery.driver?.name && (
//                 <InfoRow icon="user" label="Driver" value={
//                   delivery.driver ? delivery.driver.name : "Assigning..."
//                 } />
//               )}

//               {/* <DeliveryInfoRow icon="calendar" label="Delivery ETA" value={
//                   delivery.deliveryTime ? formatDate(delivery.deliveryTime) : "—"
//                 } colors={colors} /> */}

//               {delivery.assignedAt && (
//                 <InfoRow icon="clock" label="Assigned" value={formatDate(delivery.assignedAt)} />
//               )}
//               {delivery.pickedUpAt && (
//                 <InfoRow icon="package" label="Picked up" value={formatDate(delivery.pickedUpAt)} />
//               )}
//               {delivery.deliveredAt && (
//                 <InfoRow icon="check-circle" label="Delivered" value={formatDate(delivery.deliveredAt)} />
//               )}
//               {delivery.duration != null && delivery.duration > 0 && (
//                 <InfoRow icon="clock" label="Est. duration" value={`${delivery.duration} min`} />
//               )}

//             </View>
//           )}
//         </View>
// */
