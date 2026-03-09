import { DeliveryStatusBadge } from "@/@package/shared/components/ui/delivery-status-badge";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { getTimeAgo } from "@/@package/shared/lib/utils";
import type { Delivery } from "@/@package/shared/types/schema";
import { RenderXAFCard } from "@/components/common";
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useImperativeHandle, useRef } from "react";
import { Platform, Pressable, Text, View } from "react-native";

import ActionSheetModal from "@/@package/shared/components/modal/action-sheet-modal";
import {
  DeliveryContextActionsKeys, getDeliveryContextActions,
  getDeliveryStatusConfig,
  getDeliveryTypeLabel
} from "@/@package/shared/lib/delivery-utils";
import { useDeliveryActions } from "../../hooks/useDeliveryActions";
import { useLeeModal } from "../modal/core/lee-modal-hook";


/**
 * Premium delivery list card — status stripe, route hint, time, type badge, navigate.
 */

interface DeliveryCardProps {
  delivery: Delivery;
  showPickup?: boolean;
  nameType?: "vendor" | "customer"
  onPress?: () => void;
  // onLongPress?: () => void;
}

export function getUsername(d: Delivery, type: DeliveryCardProps["nameType"]): string {
  const order = d.order;
  const cName = order ? `${order.user?.firstName ?? ""} ${order.user?.lastName ?? ""}`.trim() || "Customer" : "Customer";
  const vName = order ? order.vendor?.name?.trim() || "Vendor" : "Vendor";
  return type === "vendor" ? vName : cName
}
export function getPickupAddress(d: Delivery): string {
  const pickup = d.locations?.find((l) => l.type === "pickup");
  return pickup?.address ?? "Pickup";
}

export function getDropoffAddress(d: Delivery): string {
  const drop = d.locations?.find((l) => l.type === "dropoff");
  return drop?.address ?? "Delivery";
}

export function DeliveryCard({ delivery, onPress, nameType = "customer", showPickup }: DeliveryCardProps) {
  const config = getDeliveryStatusConfig(delivery.status);
  const dropoff = getDropoffAddress(delivery);
  const pickup = getPickupAddress(delivery);
  const name = getUsername(delivery, nameType)
  const { colors } = useThemeColor();
  const buttonRef = useRef<{ handleOpenMenu: () => void } | null>(null);

  const handlePress = (e: any) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  }
  const handleLongPress = (e: any) => {
    // e?.stopPropagation?.();
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // if (onLongPress) onLongPress?.();
    // else
    buttonRef.current?.handleOpenMenu?.();
  }

  return (
    <Pressable
      onPress={handlePress}
      onLongPress={handleLongPress}
      style={({ pressed }) => [
        { opacity: pressed ? 0.96 : 1, borderCurve: "continuous" },
      ]}
      className="rounded-2xl border border-border bg-card overflow-hidden"
    >
      {/* Top Bar: Financials & Status */}
      <View className="flex-row gap-2 items-center px-4 pt-4 pb-2">
        <View className="flex-row items-baseline gap-1">
          <RenderXAFCard
            amount={delivery.earnings}
            amtClassName="text-base font-bold text-foreground"
            xafClassName="text-[10px] font-bold text-primary"
            toFixed
          />
        </View>
        <DeliveryStatusBadge size="sm" status={delivery.status} />
        <View className="ml-auto">
          <DeliveryActionsButton ref={buttonRef} delivery={delivery} filter={["cancel", "reject",]} />
        </View>
      </View>

      <View className="flex-row px-4 pb-4">
        {/* Streamlined Route Visual */}
        <View className="items-center mr-4 w-4 shrink-0">
          <View className="w-8 h-8 rounded-full items-center justify-center border-2 border-border mt-1.5" style={{ borderColor: "transparent", backgroundColor: config.bgColor }}>
            <Feather name="package" size={14} color={config.color} />
          </View>
          <View className="w-px flex-1 my-1 bg-border" style={{ borderStyle: 'dashed' }} />
          <View className="w-8 h-8 rounded-full items-center justify-center border-2 border-border" style={{ borderColor: config.color, backgroundColor: config.bgColor }}>
            <Feather name="map-pin" size={14} color={config.color} />
          </View>
        </View>

        {/* Content Section */}
        <View className="flex-1 min-w-0">
          <View className="flex-row justify-between items-start">
            <View className="flex-1">
              <ThemeText className="text-base font-bold text-foreground" numberOfLines={1}>
                {name}
              </ThemeText>
              <Text className="text-foreground-muted text-xs font-medium">
                #{delivery.order?.number} • {getDeliveryTypeLabel(delivery.type)}
              </Text>
            </View>
          </View>

          {/* Location & Meta */}
          <View className="mt-3 py-2 border-t border-border/50">
            <View className="flex-row items-center gap-2">
              <MaterialCommunityIcons name="arrow-up-bold-circle" size={16} color={colors.primary} />
              <ThemeText className="text-sm flex-1 text-foreground font-medium" numberOfLines={showPickup ? 1 : 2}>
                {pickup}
              </ThemeText>
            </View>
            {showPickup && (
              <View className="flex-row items-center gap-2 mt-1">
                <MaterialCommunityIcons name="arrow-down-bold-circle" size={16} color={colors.tertiary ?? colors.primary} />
                <ThemeText className="text-sm flex-1 text-foreground font-medium" numberOfLines={1}>
                  {dropoff}
                </ThemeText>
              </View>
            )}

            <View className="flex-row items-center mt-2 gap-3">
              <View className="flex-row items-center gap-1">
                <Feather name="clock" size={12} color={colors.foregroundMuted} />
                <Text className="text-[11px] text-foreground-muted font-bold">
                  {delivery.duration} MIN
                </Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Feather name="calendar" size={12} color={colors.foregroundMuted} />
                <Text className="text-[11px] text-foreground-muted font-bold">
                  {getTimeAgo(delivery.assignedAt || delivery.createdAt)}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Status Progress Accent */}
      <View
        className="h-1 w-full absolute bottom-0"
        style={{ backgroundColor: config.color, opacity: 0.3 }}
      />
    </Pressable>
  );
}


// export function DeliveryCardLoader({ large = false }) {
//   return (
//     <View
//       className={`bg-background-primary issue__shadow-sm rounded-xl  ${large ? "p-4 mb-4" : " p-4 w-72 mr-3 border_border-background-primary"}`}>
//       <View className="flex-row justify-between items-start mb-1">
//         <SkeletonUI widthPercentage={0.35} height={18} />
//         <SkeletonUI widthPercentage={0.2} height={18} />
//       </View>
//       <SkeletonUI widthPercentage={0.5} className="mb-4" />

//       <View>
//         <View className="flex-row gap-x-4 mb-2">
//           <SkeletonUI width={16} height={16} />
//           <SkeletonUI widthPercentage={0.5} />
//         </View>
//         <View className="flex-row gap-x-4 mb-4">
//           <SkeletonUI width={16} height={16} />
//           <SkeletonUI widthPercentage={0.7} />
//         </View>
//       </View>

//       <View className="flex-row justify-between items-start">
//         <View className="flex-row gap-x-2 items-start">
//           <SkeletonUI widthPercentage={0.33} />
//           <SkeletonUI widthPercentage={0.3} />
//         </View>
//         <SkeletonUI widthPercentage={0.2} />
//       </View>
//     </View>
//   );
// }

interface ButtonProps {
  delivery: Delivery,
  ref?: React.RefObject<{ handleOpenMenu: () => void } | null>
  filter?: DeliveryContextActionsKeys[]
}

export function DeliveryActionsButton({ delivery, ref, filter }: ButtonProps) {
  const { colors } = useThemeColor();
  const modal = useLeeModal()
  const { handleMenuAction } = useDeliveryActions(delivery, filter)

  // Handle Menu
  const handleOpenMenu = useCallback(() => {
    const actionsConfig = getDeliveryContextActions(delivery, "vendor", filter);
    modal.show({
      component: ActionSheetModal,
      data: {
        title: "Delivery Options",
        subTitle: `Order #${delivery.order?.number} - ${getUsername(delivery, "vendor")}`,
        actions: actionsConfig
      },
      presentation: "bottomFullScreen",
      onComplete: (id: DeliveryContextActionsKeys) => {
        handleMenuAction(id);
      },
    });
  }, [modal, handleMenuAction]);

  useImperativeHandle(ref, () => ({
    handleOpenMenu,
  }));

  return (
    <Pressable
      onPress={handleOpenMenu}
      hitSlop={8}
      className="p-2"
    >
      <Ionicons name="ellipsis-vertical" size={16} color={colors.foregroundMuted} />
    </Pressable>
  );
}
