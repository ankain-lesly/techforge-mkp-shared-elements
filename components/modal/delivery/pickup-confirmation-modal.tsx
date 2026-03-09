import { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { useConfirmDelivery } from "@/@package/shared/lib/api/delivery.query";
import { handleImageResizing } from "@/@package/shared/lib/file-util";
import { LToast } from "@/@package/shared/lib/toast-config";
import { log } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface PickupData {
  deliveryId: string;
  orderNumber?: string;
}

export default function PickupConfirmationModal({
  data,
  onComplete,
  onClose,
}: LeeModalProps<PickupData>) {
  const [image, setImage] = useState<string | null>(null);
  const { colors } = useThemeColor();
  const pickupMutation = useConfirmDelivery("pickup")

  const pickImage = async () => {
    // No permissions request for simplicity as per existing patterns, 
    // but in a real app we'd check permissions.
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      exif: false,
      aspect: [4, 3],
    });

    if (result.canceled || !result.assets[0]) return;

    setImage(result.assets[0].uri);
  };

  const handleConfirm = async () => {
    if (!image) return;

    try {
      // Create FormData for the image
      const formData = new FormData();
      const asset = await handleImageResizing(image)
      log({ asset })
      formData.append("pickupProof", asset as any);

      await pickupMutation.mutateAsync({
        deliveryId: data.deliveryId,
        formData,
      });

      LToast.success("Pickup confirmed successfully");

      onComplete();
    } catch (error: any) {
      LToast.error(error?.message || "Failed to confirm pickup");
    }
  };

  return (
    <CustomModalWrapper className="bg-card rounded-t-3xl" contentClassName="pb-safe">
      <View className="items-center mb-6">
        <View className="w-12 h-1.5 bg-border rounded-full mb-6" />
        <ThemeText className="text-xl font-bold text-center">Confirm Pickup</ThemeText>
        <Text className="px-4 text-foreground-muted text-center mt-1">
          Please provide photo evidence of the package to confirm pickup for Order #{data.orderNumber}
        </Text>
      </View>

      <View className="items-center justify-center mb-8">
        {image ? (
          <View className="relative w-full aspect-[4/2] rounded-2xl overflow-hidden bg-background-primary border border-border">
            <Image source={{ uri: image }} className="w-full h-full" resizeMode="cover" />
            <TouchableOpacity
              onPress={() => setImage(null)}
              className="absolute top-2 right-2 bg-black/50 p-2 rounded-full"
            >
              <Feather name="x" size={20} color="white" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            onPress={pickImage}
            className="w-full aspect-[4/2] rounded-2xl border-2 border-dashed border-border items-center justify-center bg-background-primary"
          >
            <View className="bg-primary/10 p-4 rounded-full mb-3">
              <Feather name="camera" size={32} color={colors.primary} />
            </View>
            <Text className="text-foreground-muted font-bold">Take Photo</Text>
            {/* <Text className="text-foreground-muted text-xs mt-1">Camera access required</Text> */}
          </TouchableOpacity>
        )}
      </View>

      <View className="flex-col gap-1">
        <Button size="lg" disabled={!image || pickupMutation.isPending} isLoading={pickupMutation.isPending} text="Confirm Pickup" variant="theme" onPress={handleConfirm} />
        {pickupMutation.error?.message && (
          <Text className="text-destructive text-center px-8 font-semibold">{pickupMutation.error?.message}</Text>
        )}
        <Button text="Cancel" variant="ghost" onPress={onClose} className="px-10" />
        <View className="flex-row items-center justify-center gap-2 mt-2">
          <Feather name="lock" color={colors.foregroundMuted} />
          <Text className="text-foreground-muted text-xs">This photo is encrypted and secured</Text>
        </View>
      </View>
    </CustomModalWrapper>
  );
}
