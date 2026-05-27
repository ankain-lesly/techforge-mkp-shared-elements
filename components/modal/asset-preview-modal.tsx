import { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useMemo } from "react";
import { Dimensions, TouchableOpacity, View } from "react-native";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";

export interface AssetPreviewData {
  url: string | string[];
  title?: string;
}

export default function AssetPreviewModal({
  data,
  onClose,
}: LeeModalProps<AssetPreviewData>) {
  const { width, height } = Dimensions.get("window");

  // Normalise data?.media → always string[]
  const mediaUrls = useMemo<string[]>(() => {
    const raw = data.url;
    if (!raw) return [];
    return Array.isArray(raw) ? raw : [raw];
  }, [data?.url]);

  return (
    <View className="h-full w-full items-center justify-center bg-black/80">
      {/* Header */}
      {/* <CustomHeader
        className="absolute top-0 left-0 right-0 w-full"
        // style
        title={data.title || "Image Preview"}
        back
        onBack={onClose}
      /> */}
      <View className="absolute pt-2 top-0 left-0 right-0 flex-row items-center justify-between z-50">
        <ThemeText className="text-white font-semibold text-xl">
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
        style={{ width, height: height * 0.7 }}
        entering={ZoomIn.duration(300)}
        className="w-full aspect-square rounded-3xl overflow-hidden bg-foreground-muted"
      >
        <Image
          source={{ uri: mediaUrls[0] }}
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
