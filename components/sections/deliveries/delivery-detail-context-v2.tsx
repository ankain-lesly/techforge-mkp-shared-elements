import Button from "@/@package/shared/components/ui/button";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import React, { ReactNode } from "react";

import AnimatedTimer from "@/@package/shared/components/ui/animated-timer";
import { DeliveryStatusBadge } from "@/@package/shared/components/ui/delivery-status-badge";
import { useDistanceMatrix } from "@/@package/shared/hooks/useDistanceMatrix";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { useLocation } from "@/@package/shared/hooks/useUserLocation";
import {
  DeliveryContextActionsKeys,
  getDeliveryPrimaryAction,
  isStatusAfter,
} from "@/@package/shared/lib/delivery-utils";
import { shadows } from "@/@package/shared/lib/styles.util";
import {
  calculateDeliverySummary,
  cn,
  formatDate,
  getTimeAgo,
} from "@/@package/shared/lib/utils";
import { Delivery } from "@/@package/shared/types/schema";
import { Feather, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { DeliveryMapPreview } from "../../map/delivery-map-preview";
import { CustomerCard, VendorCard } from "../orders/logistics-card";
import { OrderItemsList } from "../orders/order-items-list";
// import { useDeliveryActions } from "./useDeliveryActions";
import { RenderXAFCard } from "../../common";

interface Props {
  delivery: Delivery;
  isRefreshing: boolean;
  handleRefresh: () => void;
  children?: ReactNode;
  handleMenuAction: (id: DeliveryContextActionsKeys) => void;
}

export function DeliveryDetailContentV2({
  delivery,
  isRefreshing,
  handleRefresh,
  handleMenuAction,
  children,
}: Props) {
  const { colors } = useThemeColor();
  const router = useRouter();
  // const { handleMenuAction } = useDeliveryActions(delivery, {
  //   ...DELIVERY_ACTIONS_CONFIG,
  // });

  // Get pickup and dropoff locations
  const pickupLocation = delivery?.locations?.find(
    (loc) => loc.type === "pickup",
  );
  const dropoffLocation = delivery?.locations?.find(
    (loc) => loc.type === "dropoff",
  );

  // More robust check for picked up
  const needsPickup =
    delivery.status === "assigned" ||
    delivery.status === "accepted" ||
    delivery.status === "pending";

  const pickupCoords = pickupLocation
    ? {
        latitude: Number(pickupLocation.latitude),
        longitude: Number(pickupLocation.longitude),
      }
    : null;
  const dropoffCoords = dropoffLocation
    ? {
        latitude: Number(dropoffLocation.latitude),
        longitude: Number(dropoffLocation.longitude),
      }
    : null;

  const targetLocation = needsPickup ? pickupLocation : dropoffLocation;
  const destination = targetLocation
    ? {
        latitude: Number(targetLocation.latitude),
        longitude: Number(targetLocation.longitude),
      }
    : null;

  // Real-time Location Tracking
  const { location: userLocation } = useLocation();

  const { data: routeInfo } = useDistanceMatrix(userLocation, destination);

  if (!delivery) return null;

  const action = getDeliveryPrimaryAction(delivery);
  const isAcceptable = !isStatusAfter(delivery.status, "accepted");
  const isScheduledHold =
    delivery.type === "scheduled" && delivery.status === "accepted";
  const countdownTarget =
    isScheduledHold && delivery.scheduledWindows?.startAt
      ? delivery.scheduledWindows.startAt
      : delivery.deliveryTime;
  const showCountdown =
    !!countdownTarget &&
    (isAcceptable || isScheduledHold) &&
    delivery.type === "scheduled";

  const summary = calculateDeliverySummary(delivery);

  const netCodFee = Math.max(
    0,
    Math.round(
      Number(delivery.deliveryFee || 0) - Number(delivery.discount || 0),
    ),
  );
  const showCodCollectionBanner =
    delivery.feePaymentMethod === "cash_on_delivery" &&
    delivery.feePaymentStatus === "pending" &&
    netCodFee > 0;

  // const isTrackingDelivery = isStatusAfter(delivery.status, "accepted");
  // if (isTrackingDelivery && !userLocation) {
  //   return (
  //     <View className="flex-1 bg-background-primary items-center justify-center">
  //       <View className="absolute inset-0 items-center justify-center opacity-10">
  //         <MaterialIcons name="map" size={100} color={colors.foreground} />
  //       </View>
  //       <ThemeText>Location Service Not available</ThemeText>
  //     </View>
  //   );
  // }

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
        className="flex-1"
        contentContainerClassName="gap-4 pb-20"
        showsVerticalScrollIndicator={false}>
        {/* Delivery Map preview — tap to open full navigation */}
        <View
          style={{ height: 340 }}
          className="rounded-2xl w-full overflow-hidden border border-border bg-background-primary">
          {pickupCoords || dropoffCoords ? (
            <>
              <DeliveryMapPreview
                driver={userLocation}
                pickup={pickupCoords}
                dropoff={dropoffCoords}
                pickupLogoUrl={delivery.vendor?.logoUrl}
                mode={needsPickup ? "pickup" : "dropoff"}
                active={isStatusAfter(delivery.status, "accepted")}
              />
              {/* Tap-to-expand affordance */}
              <View className="absolute bottom-3 right-3 flex-row items-center gap-1.5 bg-background/90 px-3 py-1.5 rounded-full">
                <Feather
                  name="maximize-2"
                  size={12}
                  color={colors.foreground}
                />
                <ThemeText className="text-xs font-semibold text-foreground">
                  Navigate
                </ThemeText>
              </View>
            </>
          ) : (
            <View className="flex-1 items-center justify-center">
              <View className="absolute inset-0 items-center justify-center opacity-10">
                <MaterialIcons
                  name="map"
                  size={100}
                  color={colors.foreground}
                />
              </View>
            </View>
          )}
        </View>

        <View>
          {/* Header Amount Stats */}
          <View className="px-6 py-2 border-b border-b-border bg-card relative overflow-hidden">
            {/* Header Loader */}
            {isRefreshing && (
              <View className="mb-3 h-1 bg-primary/10 overflow-hidden">
                <View className="h-full bg-primary w-1/3 animate-pulse" />
              </View>
            )}

            {delivery.type === "scheduled" && (
              <View className="mb-3 bg-warning/15 border-l-4 border-warning rounded-xl px-3 py-2 flex-row items-center gap-3">
                <Feather name="clock" color={colors.warning} size={18} />
                <View>
                  <ThemeText className="text-warning font-semibold text-base">
                    Scheduled: {formatDate(delivery.deliveryTime)}
                  </ThemeText>
                  <ThemeText className="text-xs text-foreground-muted">
                    Accept now, start closer to the scheduled time.
                  </ThemeText>
                </View>
              </View>
            )}
          </View>

          <View className="px-6 py-4 border-b border-b-border bg-card relative overflow-hidden">
            {showCountdown && countdownTarget && (
              <AnimatedTimer
                deliveryTime={countdownTarget}
                className={cn(
                  "absolute inset-0",
                  new Date(countdownTarget).getTime() < Date.now()
                    ? "bg-destructive/20"
                    : "bg-primary/20",
                )}
              />
            )}

            <View className="flex-row justify-between items-start">
              <View className="flex-1">
                <View className="mb-4">
                  <ThemeText className="text-xs font-bold text-foreground-muted uppercase tracking-widest mb-1">
                    Potential Earnings
                  </ThemeText>
                  <View className="flex-row items-baseline gap-1">
                    <RenderXAFCard
                      amount={summary?.driverEarnings}
                      toFixed
                      xafClassName="text-xl font-bold"
                      amtClassName="text-3xl font-black text-foreground fx__nt-raleway-bold"
                    />
                  </View>
                </View>

                {/* Real-time Route Stats */}
                <View className="flex-row items-center gap-3">
                  <View className="flex-row items-center gap-1.5 bg-foreground/5 px-2.5 py-1.5 rounded-xl">
                    <Ionicons
                      name="location"
                      size={12}
                      color={colors.primary}
                    />
                    <Text className="text-xs text-foreground font-bold">
                      {routeInfo?.distance
                        ? routeInfo.distance.text
                        : `${delivery.distance || 0} km`}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-1.5 bg-foreground/5 px-2.5 py-1.5 rounded-xl">
                    <Ionicons name="time" size={12} color="#10B981" />
                    <Text className="text-xs text-foreground font-bold">
                      {routeInfo?.duration
                        ? routeInfo.duration.text
                        : `${delivery.duration || 0} min`}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-1.5 bg-foreground/5 px-2.5 py-1.5 rounded-xl">
                    <Feather
                      name="calendar"
                      size={12}
                      color={colors.foregroundMuted}
                    />
                    <Text className="text-xs text-foreground font-bold">
                      {getTimeAgo(delivery.assignedAt || delivery.createdAt)}
                    </Text>
                  </View>
                </View>
              </View>

              {showCountdown && countdownTarget && (
                <View className="items-end">
                  <View
                    className={cn(
                      "relative px-3 py-2 rounded-2xl overflow-hidden items-center justify-center min-w-20",
                      new Date(countdownTarget).getTime() < Date.now()
                        ? "bg-destructive/10"
                        : "bg-primary/10",
                    )}>
                    <AnimatedTimer
                      deliveryTime={countdownTarget}
                      className={cn(
                        "absolute inset-0",
                        new Date(countdownTarget).getTime() < Date.now()
                          ? "bg-destructive/20"
                          : "bg-primary/20",
                      )}
                    />
                    <ThemeText
                      className={cn(
                        "text-[10px] font-black uppercase tracking-tighter mb-0.5",
                        new Date(countdownTarget).getTime() < Date.now()
                          ? "text-destructive"
                          : "text-primary",
                      )}>
                      {isScheduledHold
                        ? new Date(countdownTarget).getTime() < Date.now()
                          ? "Start Now"
                          : "Starts In"
                        : new Date(countdownTarget).getTime() < Date.now()
                          ? "Expired"
                          : "Time Left"}
                    </ThemeText>
                    <Text
                      className={cn(
                        "text-xs font-bold",
                        new Date(countdownTarget).getTime() < Date.now()
                          ? "text-destructive"
                          : "text-foreground",
                      )}>
                      {getTimeAgo(countdownTarget)}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </View>
        </View>

        {showCodCollectionBanner ? (
          <View className="mx-6 mt-4 bg-warning/15 border-l-4 border-warning rounded-xl px-3 py-2 flex-row gap-3 items-center">
            <Feather name="dollar-sign" size={18} color={colors.warning} />
            <View className="flex-1">
              <ThemeText className="text-base font-bold text-warning tracking-wider">
                Cash on delivery
              </ThemeText>
              <ThemeText className="text-xs text-foreground-muted">
                Collect delivery fee in cash from the customer at dropoff.
              </ThemeText>
            </View>
            <RenderXAFCard
              amount={netCodFee}
              amtClassName="text-foreground font-bold text-lg"
              xafClassName="text-xs text-foreground-muted"
            />
          </View>
        ) : null}

        {/* SECTION: Pickup and Delivery Details */}
        <VendorCard
          order={delivery.order!}
          delivery={delivery}
          isDelivery={delivery.order?.type === "delivery"}
        />
        <CustomerCard
          order={delivery.order!}
          delivery={delivery}
          isDelivery={delivery.order?.type === "delivery"}
        />

        {/* Order Items */}
        <OrderItemsList order={delivery.order!} />

        {/* <DeliveryTimeline order={delivery?.order} delivery={delivery} /> */}
        {children}
      </ScrollView>
      {/* HEADER INFO */}
      <View className="absolute top-safe-offset-2 left-0 right-0">
        <View className="flex-row justify-between items-center px-4">
          <View
            style={shadows.lg}
            // onPress={() => router.back()}
            className="flex-row items-center gap-2 bg-background px-4 py-2 rounded-full issue__shadow-lg">
            <ThemeText className="font-semibold text-foreground">
              {`Delivery - #${delivery.order?.number}`}
            </ThemeText>
            <DeliveryStatusBadge status={delivery.status} size="sm" />
          </View>

          {/* Distance Data */}
          <TouchableOpacity
            style={shadows.lg}
            onPress={() => router.back()}
            className="bg-background p-2 rounded-full issue__shadow-lg">
            <Ionicons name="close" size={22} color="grey" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Persistent Bottom Action Bar */}
      {action && action.length > 0 && (
        <View className="bg-card border-t border-border px-6 pt-2 _flex-row shadow-2xl pb-safe-offset-2 gap-2">
          {action.map((a) => {
            return (
              <Button
                key={a.id}
                onPress={() => handleMenuAction(a.id)}
                {...a.button}
              />
            );
          })}
        </View>
      )}
    </View>
  );
}
