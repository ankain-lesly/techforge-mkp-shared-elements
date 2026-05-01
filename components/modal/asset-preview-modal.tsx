import { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import React from "react";
import { Dimensions, TouchableOpacity, View } from "react-native";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";

interface AssetPreviewData {
  url: string;
  title?: string;
}

export default function AssetPreviewModal({
  data,
  onClose,
}: LeeModalProps<AssetPreviewData>) {
  const { colors } = useThemeColor();
  const { width, height } = Dimensions.get("window");

  return (
    <View className="h-full w-full items-center justify-center">
      {/* Header */}
      <View className="absolute top-12 left-0 right-0 flex-row items-center justify-between px-6 z-50">
        <ThemeText className="text-white font-bold text-lg">
          {data.title || "Image Preview"}
        </ThemeText>
        <TouchableOpacity
          onPress={onClose}
          className="size-10 rounded-full bg-white/10 items-center justify-center"
        >
          <Feather name="x" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* Image Container */}
      <Animated.View
        // style={{ width, height: height * 0.7 }}
        entering={ZoomIn.duration(300)}
        className="w-full bg-border aspect-square rounded-3xl overflow-hidden"
      >
        <Image
          source={{ uri: data.url }}
          contentFit="contain"
          style={{ width: "100%", height: "100%" }}
          transition={200}
        />
      </Animated.View>

      {/* Footer Info */}
      <Animated.View
        entering={FadeIn.delay(200)}
        className="absolute bottom-12 px-6 items-center"
      >
        <ThemeText className="text-white/60 text-xs text-center">
          High resolution preview • Tap X to dismiss
        </ThemeText>
      </Animated.View>
    </View>
  );
}
