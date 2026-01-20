import AnimatedTimer from "@/@package/shared/components/ui/animated-timer";
import Button from "@/@package/shared/components/ui/button";
import {
  CustomModalFooter,
  CustomModalWrapper,
} from "@/@package/shared/components/ui/custom-modal";
import { DeliveryStatusBadge } from "@/@package/shared/components/ui/delivery-status-badge";
import { getDeliveryNextAction } from "@/@package/shared/lib/delivery-utils";
import { getTimeAgo } from "@/@package/shared/lib/utils";
import { Delivery } from "@/@package/shared/types/schema";
import { RenderXAFCard } from "@/components/common";
import DeliveryMap from "@/components/map/delivery-map";
import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LeeModalProps } from "../core/lee-modal-hook";

export default function DeliveryDetailsModal({
  visible,
  onClose,
  data: delivery,
  onComplete,
}: LeeModalProps<Delivery>) {
  const insets = useSafeAreaInsets();

  const handleAccept = async () => {
    onComplete("accept");
  };
  const handleDecline = async () => {
    onComplete("decline");
  };

  const handleClose = () => {
    onClose();
  };

  if (!visible || !delivery) return null;

  // Get pickup and dropoff locations
  const pickupLocation = delivery?.locations?.find(
    (loc) => loc.type === "pickup"
  );
  const dropoffLocation = delivery?.locations?.find(
    (loc) => loc.type === "dropoff"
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

  return (
    <CustomModalWrapper
      contentClassName="p-0 overflow-hidden"
      footer={
        <CustomModalFooter style={{ paddingBottom: insets.bottom }}>
          {isAcceptable && (
            <View className="flex-row gap-x-4">
              <Button
                onPress={handleDecline}
                text="Decline"
                variant="ghost"
                className="bg-light-soft"
                textClassName="text-danger"
              />

              <Button
                onPress={handleAccept}
                text="Accept Request"
                className="flex-1 bg-theme"
                textClassName="text-white"
              />
            </View>
          )}

          {!isAcceptable && (
            <Button
              className="flex-1 bg-theme"
              textClassName="text-white"
              onPress={() => {
                handleClose();
                action.action();
              }}
              text={action.text}
            />
          )}
        </CustomModalFooter>
      }>
      {/* Delivery Details */}
      <View className="w-12 my-4 h-1 bg-muted rounded-full self-center" />
      <View className="px-6 pb-0 flex-row justify-between items-center">
        <Text className="text-dark-soft text-2xl mb-4">Delivery Details</Text>
        <TouchableOpacity
          onPress={handleClose}
          disabled={false}
          className=" p-2 rounded-full">
          <Ionicons name="close" size={20} color="#9CA3AF" />
        </TouchableOpacity>
      </View>

      {/* Delivery Map */}
      <DeliveryMap
        driver={origin}
        pickup={origin}
        dropoff={destination}
        mode="pickup"
        height={200}
      />

      {/* Delivery Details */}
      <View className="p-6">
        {/* Header Amount Stats */}
        <View className="border-b border-b-light-soft mb-4 issue__shadow-2xl bg-light relative">
          <View className="flex-row justify-between items-start mb-6">
            <View>
              <RenderXAFCard
                amount={delivery.earnings}
                reverse
                toFixed
                xafClassName="text-base"
                amtClassName="text-2xl"
              />
              <Text className="text-dark-soft ">
                {delivery.distance} km • {getTimeAgo(delivery.deliveryTime!)}
              </Text>
            </View>

            {isAcceptable ? (
              <View className="relative px-3 py-1 rounded-full">
                <AnimatedTimer
                  deliveryTime={delivery.deliveryTime!}
                  className="absolute inset-0 bg-theme/20 rounded-full"
                />
                <Text className="text-danger font-semibold">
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
            <Text className="text-lg font-semibold text-dark">
              Pickup{" "}
              <Text className="text-sm text-dark">
                ({delivery.order?.vendor?.name})
              </Text>
            </Text>
            <Text className="text-base text-muted">
              {pickupLocation?.address}
            </Text>
            {delivery.instructions && (
              <View className="mt-2 bg-yellow-50 p-3 rounded-xl border border-yellow-200">
                <Text className="text-yellow-700 text-sm">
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
            <Text className="text-lg font-semibold text-dark">
              Dropoff{" "}
              <Text className="text-sm text-dark">
                ({delivery.order?.user?.firstName} {delivery.order?.user?.lastName})
              </Text>
            </Text>
            <Text className="text-base text-muted">
              {dropoffLocation?.address}
            </Text>
            {delivery.instructions && (
              <Text className="text-sm text-gray-600">
                {delivery.instructions}
              </Text>
            )}
          </View>
        </View>

        {/* Order Details */}
        <View className="border-t border-t-light-soft pt-4 px-2 issue__shadow-2xl">
          <View className="flex-row items-center">
            <Ionicons name="restaurant-outline" size={16} color="#F59E0B" />
            <Text className="font-bold text-base text-dark ml-2">
              Order Details
            </Text>
          </View>

          {items?.map((item: any, index: number) => (
            <View
              key={index}
              className={`flex-row items-center justify-between py-2 ${index < items?.length - 1 ? "border-b border-light-soft" : ""}`}>
              <View className="flex-1">
                <Text className="text-dark font-medium">
                  {item.product.name}
                </Text>
                <Text className="text-dark-soft text-sm">
                  Qty: {item.quantity}
                </Text>
              </View>
              <Text className="text-dark font-semibold">
                {item.product.price} XAF
              </Text>
            </View>
          )) || (
              <Text className="text-dark-soft text-center py-4">
                No order items available
              </Text>
            )}
        </View>
      </View>
    </CustomModalWrapper>
  );
}
