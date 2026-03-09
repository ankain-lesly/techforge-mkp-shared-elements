import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Button from "./button";
import { SkeletonUI } from "./skeleton-ui";

export function PageLoader({ onRetry, isError }: any) {
  return (
    <SafeAreaView className="flex-1 py-8 px-4 bg-background gap-x-4 items-center justify-between">
      <View className="w-full">
        {/* Header */}
        <View className="mb-4">
          <View className="flex-row justify-between items-center mmb-8">
            <TouchableOpacity
              onPress={() => router.back()}
              className="bg-background p-3 rounded-full issue__shadow-lg">
              <Ionicons name="arrow-back" size={24} color={"#444"} />
            </TouchableOpacity>
            <TouchableOpacity
              className="bg-background p-3 rounded-full issue__shadow-lg"
              onPress={() => onRetry()}>
              <Ionicons name="refresh" size={24} color={"#444"} />
            </TouchableOpacity>
          </View>
        </View>
        <View className="flex-row justify-between items-center">
          <SkeletonUI className="mb-4" height={20} widthPercentage={0.5} />
          <SkeletonUI className="mb-4" height={20} widthPercentage={0.2} />
        </View>
        <SkeletonUI widthPercentage={0.8} />
      </View>
      {/* <ActivityIndicator size={"large"} /> */}
      {isError && (
        <Button
          text="Try Again"
          className="mt-3 w-full"
          variant="outline"
          onPress={() => onRetry()}
        />
      )}
    </SafeAreaView>
  );
}
