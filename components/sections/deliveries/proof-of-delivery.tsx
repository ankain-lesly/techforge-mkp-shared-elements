import AssetPreviewModal from "@/@package/shared/components/modal/asset-preview-modal";
import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { Delivery } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import React from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

interface ProofOfDeliveryCardProps {
  delivery: Delivery;
}

export const ProofOfDeliveryCard = ({ delivery }: ProofOfDeliveryCardProps) => {
  const modal = useLeeModal();
  const proofImages = delivery.media?.filter(m => m.type === "delivery_dropoff") || [];

  if (delivery.status !== 'completed' && proofImages.length === 0) return null;

  const handlePreview = (url: string) => {
    modal.show({
      component: AssetPreviewModal,
      data: { url, title: "Proof of Delivery" },
      presentation: "bottomFullScreen"
    });
  };

  return (
    <View className="px-6 py-4">
      <View className="flex-row items-center justify-between mb-4">
        <ThemeText className="text-lg font-bold text-foreground fx__nt-raleway-bold">
          Proof of Delivery
        </ThemeText>
        <View className="bg-success/10 px-3 py-1 rounded-full flex-row items-center">
          <Feather name="check-circle" size={12} color="#10B981" />
          <ThemeText className="text-[10px] font-bold text-success uppercase ml-1.5">Verified</ThemeText>
        </View>
      </View>

      {proofImages.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-3">
          {proofImages.map((image, index) => (
            <Animated.View
              key={image.id}
              entering={FadeInDown.delay(index * 100).duration(500)}
            >
              <TouchableOpacity
                onPress={() => handlePreview(image.path)}
                className="size-32 rounded-3xl bg-foreground/5 overflow-hidden border border-foreground/5 shadow-sm"
              >
                <Image
                  source={{ uri: image.path }}
                  style={{ width: '100%', height: '100%' }}
                  contentFit="cover"
                />
                <View className="absolute bottom-2 right-2 bg-black/40 backdrop-blur-md size-8 rounded-full items-center justify-center">
                  <Feather name="maximize-2" size={14} color="white" />
                </View>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </ScrollView>
      ) : (
        <View className="bg-foreground/5 border border-dashed border-foreground/10 rounded-[32px] p-8 items-center justify-center">
          <View className="size-12 rounded-2xl bg-foreground/5 items-center justify-center mb-3">
            <Feather name="camera" size={24} color="#94A3B8" />
          </View>
          <ThemeText className="text-sm text-foreground-muted text-center font-medium">
            Courier has not uploaded proof of delivery yet.
          </ThemeText>
        </View>
      )}
    </View>
  );
};
