import { ScrollView, Text, View } from "react-native";
import { DeliveryStatus } from "../../types/schema";
import { DeliveryStatusBadge } from "./delivery-status-badge";

export function DeliveryStatusDemo() {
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
    "failed",
  ];

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="p-4">
        <Text className="text-2xl font-bold mb-6 text-gray-900">
          Delivery Status Examples
        </Text>

        <View className="gap-y-4">
          {exampleStatuses.map((status) => (
            <View
              key={status}
              className="flex-row items-center justify-between bg-gray-50 p-3 rounded-lg">
              <View className="flex-1">
                <Text className="text-sm text-gray-600 mb-1">{status}</Text>
                <DeliveryStatusBadge
                  status={status}
                  showIcon={true}
                  showProgress={true}
                  size="md"
                />
              </View>
            </View>
          ))}
        </View>

        <View className="mt-8">
          <Text className="text-lg font-semibold mb-4 text-gray-900">
            Different Sizes
          </Text>
          <View className="gap-y-3">
            <View className="flex-row items-center space-x-4">
              <Text className="text-sm text-gray-600 w-16">Small:</Text>
              <DeliveryStatusBadge
                status="accepted"
                showIcon={true}
                size="sm"
              />
            </View>
            <View className="flex-row items-center space-x-4">
              <Text className="text-sm text-gray-600 w-16">Medium:</Text>
              <DeliveryStatusBadge
                status="in_transit"
                showIcon={true}
                size="md"
              />
            </View>
            <View className="flex-row items-center space-x-4">
              <Text className="text-sm text-gray-600 w-16">Large:</Text>
              <DeliveryStatusBadge
                status="delivered"
                showIcon={true}
                size="lg"
              />
            </View>
          </View>
        </View>

        <View className="mt-8">
          <Text className="text-lg font-semibold mb-4 text-gray-900">
            With Progress
          </Text>
          <View className="gap-y-3">
            <DeliveryStatusBadge
              status="enroute_to_pickup"
              showIcon={true}
              showProgress={true}
              size="md"
            />
            <DeliveryStatusBadge
              status="picked_up"
              showIcon={true}
              showProgress={true}
              size="md"
            />
            <DeliveryStatusBadge
              status="delivered"
              showIcon={true}
              showProgress={true}
              size="md"
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
