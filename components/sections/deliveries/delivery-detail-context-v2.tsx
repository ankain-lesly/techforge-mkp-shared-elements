import Button from "@/@package/shared/components/ui/button";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
// import { DeliveryActionsButton } from "@/components/sections/deliveries/delivery-card";
// import { DeliveryDetailContent } from "@/components/sections/deliveries/delivery-detail-content";
import React from "react";

import { DeliveryStatusBadge } from "@/@package/shared/components/ui/delivery-status-badge";
import {
  calculateDeliverySummary,
  getTimeAgo,
} from "@/@package/shared/lib/utils";
import { Delivery } from "@/@package/shared/types/schema";
import { RenderXAFCard } from "@/components/common";
// import DeliveryMap from "@/components/map/delivery-map";
// import { getDeliveryNextAction } from "@/lib/delivery-utils";
// import AnimatedTimer from "@/components/ui/animated-timer";
import AnimatedTimer from "@/@package/shared/components/ui/animated-timer";
import { shadows } from "@/@package/shared/lib/styles.util";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import DeliveryMap from "../../map/delivery-map";

export function DeliveryDetailContent({ delivery }: { delivery: Delivery }) {
  if (!delivery) return null;
  // Get pickup and dropoff locations
  const pickupLocation = delivery?.locations?.find(
    (loc) => loc.type === "pickup",
  );
  const dropoffLocation = delivery?.locations?.find(
    (loc) => loc.type === "dropoff",
  );
  const destination = {
    latitude: Number(dropoffLocation?.latitude!),
    longitude: Number(dropoffLocation?.longitude!),
  };
  const origin = {
    latitude: Number(pickupLocation?.latitude!),
    longitude: Number(pickupLocation?.longitude!),
  };
  const items = delivery.order?.items;
  const action = getDeliveryNextAction(delivery.status, delivery.id);
  // const isAcceptable = action === "accept";
  const isAcceptable = (
    ["pending", "assigned", "confirmed"] as (typeof delivery.status)[]
  ).includes(delivery.status);

  const summary = calculateDeliverySummary(
    delivery,
    delivery.order?.couponUsages,
  );

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        // refreshControl={
        //   <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        // }
        className="flex-1"
        showsVerticalScrollIndicator={false}>
        {/* Delivery Details */}
        {/* <View className="w-12 my-4 h-1 bg-muted rounded-full self-center" />
      <View className="px-6 pb-0 flex-row justify-between items-center">
        <Text className="text-dark-soft text-2xl mb-4">Delivery Details</Text>
        <TouchableOpacity
          // onPress={handleClose}
          disabled={false}
          className=" p-2 rounded-full">
          <Ionicons name="close" size={20} color="#9CA3AF" />
        </TouchableOpacity>
      </View> */}
        {/* Delivery Map */}
        <DeliveryMap
          driver={origin}
          pickup={origin}
          dropoff={destination}
          mode="pickup"
          height={300}
        />

        <View className="absolute top-safe-offset-2 left-0 right-0">
          <View className="flex-row justify-between items-center px-6">
            {/* Back Button */}
            <View
              style={shadows.lg}
              // onPress={() => router.back()}
              className="bg-background px-4 py-2 rounded-full issue__shadow-lg">
              <ThemeText className="font-normal text-foreground text-xl">
                {`Delivery - #${delivery.order?.number}`}
              </ThemeText>
            </View>

            {/* Distance Data */}
            <TouchableOpacity
              style={shadows.lg}
              // onPress={ () =>

              // }
              className="bg-background p-2 rounded-full issue__shadow-lg">
              <Ionicons name="close" size={22} color="grey" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Delivery Details */}
        <View className="p-6">
          {/* Header Amount Stats */}
          <View className="border-b border-b-border mb-4 issue__shadow-2xl bg-card relative">
            <View className="flex-row justify-between items-start mb-6">
              <View>
                <RenderXAFCard
                  amount={summary.driverEarnings}
                  reverse
                  toFixed
                  xafClassName="text-base"
                  amtClassName="text-3xl"
                />
                <Text className="text-foreground-muted">
                  {delivery.distance} km • {getTimeAgo(delivery.deliveryTime!)}
                </Text>
              </View>
              {isAcceptable ? (
                <View className="relative px-3 py-1 rounded-full">
                  {/* <ThemeText>Animated TImer</ThemeText> */}
                  <AnimatedTimer
                    deliveryTime={delivery.deliveryTime!}
                    className="absolute inset-0 bg-primary/20 rounded-full"
                  />
                  <Text className="text-destructive font-semibold">
                    {getTimeAgo(delivery.deliveryTime!)} left
                  </Text>
                </View>
              ) : (
                <DeliveryStatusBadge status={delivery.status} />
              )}
            </View>
          </View>
          {/* Pickup */}
          <View className="flex-row items-start py-4">
            <Ionicons
              name="location"
              size={20}
              color="#10B981"
              className="mt-1"
            />
            <View className="ml-3 flex-1">
              <Text className="text-lg font-semibold text-foreground">
                Pickup{" "}
                <Text className="text-sm text-foreground">
                  ({delivery.order?.vendor?.name})
                </Text>
              </Text>
              <Text className="text-base text-foreground-muted">
                {pickupLocation?.address}
              </Text>
              {delivery.instructions && (
                <View className="mt-2 bg-warning/10 p-3 rounded-xl border border-warning/30">
                  <Text className="text-warning text-sm font-medium">
                    Instruction: {delivery.instructions}
                  </Text>
                </View>
              )}
            </View>
          </View>
          {/* Dropoff */}
          <View className="flex-row items-start py-4">
            <Ionicons
              name="location"
              size={20}
              color="#3b82f6"
              className="mt-1"
            />
            <View className="ml-3 flex-1">
              <Text className="text-lg font-semibold text-foreground">
                Dropoff{" "}
                <Text className="text-sm text-foreground">
                  ({delivery.order?.user?.firstName}{" "}
                  {delivery.order?.user?.lastName})
                </Text>
              </Text>
              <Text className="text-base text-foreground-muted">
                {dropoffLocation?.address}
              </Text>
              {delivery.instructions && (
                <Text className="text-sm text-foreground-muted">
                  {delivery.instructions}
                </Text>
              )}
            </View>
          </View>
          {/* Order Details */}
          <View className="border-t border-t-border pt-4 px-2 issue__shadow-2xl">
            <View className="flex-row items-center">
              <Ionicons name="restaurant-outline" size={16} color="#F59E0B" />
              <Text className="font-bold text-base text-foreground ml-2">
                Order Details
              </Text>
            </View>
            {items?.map((item: any, index: number) => (
              <View
                key={index}
                className={`flex-row items-center justify-between py-2 ${index < items?.length - 1 ? "border-b border-border" : ""}`}>
                <View className="flex-1">
                  <Text className="text-foreground font-medium">
                    {item.product.name}
                  </Text>
                  <Text className="text-foreground-muted text-sm">
                    Qty: {item.quantity}
                  </Text>
                </View>
                <Text className="text-foreground font-semibold">
                  {item.product.price} XAF
                </Text>
              </View>
            )) || (
                <Text className="text-foreground-muted text-center py-4">
                  No order items available
                </Text>
              )}
          </View>
        </View>
      </ScrollView>

      <View className="px-6 pb-safe-offset-4 pt-2 border-t border-t-border">
        {isAcceptable && (
          <View className="flex-row gap-x-4">
            <Button
              // onPress={handleDecline}
              text="Decline"
              variant="ghost"
              className="bg-background-secondary"
              textClassName="text-destructive"
            />
            <Button
              // onPress={handleAccept}
              text="Accept Request"
              className="flex-1 bg-primary"
              textClassName="text-white"
            />
          </View>
        )}
        {!isAcceptable && (
          <Button
            className="flex-1 bg-primary"
            textClassName="text-white"
            onPress={() => {
              // handleClose();
              action.action();
            }}
            text={action.text}
          />
        )}
      </View>
    </View>
  );
}
