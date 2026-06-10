import ActionSheetModal, {
  ActionSheetAction,
} from "@/@package/shared/components/modal/action-sheet-modal";
import {
  LeeModalProps,
  useLeeModal,
} from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { VerificationCodeInput } from "@/@package/shared/components/ui/verification-code-input";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { useConfirmDelivery } from "@/@package/shared/lib/api/delivery.query";
import { handleImageResizing } from "@/@package/shared/lib/file-util";
import { LToast } from "@/@package/shared/lib/toast-config";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface PickupData {
  deliveryId: string;
  orderNumber?: string;
  requirePickupCodeValidation?: boolean;
}

export default function PickupConfirmationModal({
  data,
  onComplete,
}: LeeModalProps<PickupData>) {
  const [image, setImage] = useState<string | null>(null);
  const [pickupCode, setPickupCode] = useState("");
  const { colors } = useThemeColor();
  const pickupMutation = useConfirmDelivery("pickup");
  const requiresCode = data.requirePickupCodeValidation ?? false;
  const modal = useLeeModal();

  const imagePickerOptions: ImagePicker.ImagePickerOptions = {
    mediaTypes: ["images"],
    quality: 0.8,
    exif: false,
    aspect: [4, 3],
  };

  const applyPickedImage = (uri: string) => {
    setImage(uri);
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      LToast.error("Camera access is required to take a pickup photo.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync(imagePickerOptions);
    if (result.canceled || !result.assets[0]) return;

    applyPickedImage(result.assets[0].uri);
  };

  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      LToast.error("Photo library access is required to upload an image.");
      return;
    }

    const result =
      await ImagePicker.launchImageLibraryAsync(imagePickerOptions);
    if (result.canceled || !result.assets[0]) return;

    applyPickedImage(result.assets[0].uri);
  };

  const openPhotoSourcePicker = () => {
    const actions: ActionSheetAction[] = [
      {
        id: "camera",
        title: "Take Photo",
        featherIcon: "camera",
      },
      {
        id: "gallery",
        title: "Choose from Gallery",
        featherIcon: "image",
      },
    ];

    modal.show({
      component: ActionSheetModal,
      presentation: "bottomFullScreen",
      data: {
        title: "Add pickup photo",
        subTitle: "Choose how you'd like to add proof of pickup.",
        actions,
      },
      onComplete: (action: ActionSheetAction) => {
        if (action.id === "camera") {
          void takePhoto();
        } else if (action.id === "gallery") {
          void pickFromGallery();
        }
      },
    });
  };

  const handleConfirm = async () => {
    if (!image) return;
    if (requiresCode && pickupCode.length < 5) return;

    try {
      const formData = new FormData();
      const asset = await handleImageResizing(image);
      if (!asset || Array.isArray(asset)) {
        LToast.error("Failed to process image. Please try again.");
        setImage(null);
        return;
      }
      formData.append("pickupProof", asset as unknown as Blob);
      if (requiresCode) {
        formData.append("pickupCode", pickupCode);
      }

      await pickupMutation.mutateAsync({
        deliveryId: data.deliveryId,
        formData,
      });

      // LToast.success("Pickup confirmed successfully");
      onComplete();

      modal.success({
        title: "Pickup Confirmed",
        message:
          "You have successfully confirmed the pickup. Proceed to the next step and deliver the order to the customer.",
        continueText: "Continue to delivery",
      });
    } catch (error: any) {
      LToast.error(error?.message || "Failed to confirm pickup");
    }
  };

  const canSubmit =
    !!image &&
    (!requiresCode || pickupCode.length === 5) &&
    !pickupMutation.isPending;

  return (
    <CustomModalWrapper
      nudge
      closeBtn
      title="Confirm Pickup"
      subTitle={`Photo to confirm pickup for Order ${data.orderNumber}`}>
      {/* <View className="items-center mb-6">
        <ThemeText className="text-xl font-bold text-center">
          Confirm Pickup
        </ThemeText>
        <Text className="px-4 text-foreground-muted text-center mt-1">
          Add photo evidence of the package to confirm pickup for Order #
          {data.orderNumber}
        </Text>
      </View> */}

      <View className="items-center justify-center mb-8">
        {image ? (
          <View className="relative w-full aspect-4/2 rounded-2xl overflow-hidden bg-background-primary border border-border">
            <Image
              source={{ uri: image }}
              className="w-full h-full"
              resizeMode="cover"
            />
            <TouchableOpacity
              onPress={openPhotoSourcePicker}
              className="absolute top-2 right-2 bg-black/50 px-3 py-2 rounded-full flex-row items-center gap-1">
              <Feather name="edit-2" size={14} color="white" />
              <Text className="text-white text-xs font-semibold">Change</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            onPress={openPhotoSourcePicker}
            className="w-full aspect-4/2 rounded-2xl border-2 border-dashed border-border items-center justify-center bg-background-primary">
            <View className="bg-primary/10 p-4 rounded-full mb-3">
              <Feather name="camera" size={32} color={colors.primary} />
            </View>
            <Text className="text-foreground-muted font-bold">Add photo</Text>
            <Text className="text-foreground-muted text-sm mt-1 px-6 text-center">
              Take a photo or choose from gallery
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {requiresCode ? (
        <View className="mb-6">
          <Text className="text-foreground-muted text-center mb-4 px-4">
            Enter the 5-digit code on the package
          </Text>
          <VerificationCodeInput
            value={pickupCode}
            onChange={setPickupCode}
            length={5}
          />
        </View>
      ) : null}

      <View className="bg-background rounded-xl p-6 issue__shadow-sm mb-8">
        <Text className="text-lg font-semibold text-foreground mb-4">
          Pickup Checklist
        </Text>

        <View className="gap-y-4">
          <View className="flex-row items-center">
            <View className="w-6 h-6 bg-primary/10 rounded-full items-center justify-center mr-3">
              <Feather name="check" size={14} color="white" />
            </View>
            <Text className="text-foreground-primary flex-1">
              Package contents verified
            </Text>
          </View>

          <View className="flex-row items-center">
            <View
              className={`w-6 h-6 rounded-full items-center justify-center mr-3 ${
                image ? "bg-primary/10" : "bg-gray-300"
              }`}>
              <Feather name="check" size={14} color="white" />
            </View>
            <Text className="text-foreground-primary flex-1">
              Package photo added
            </Text>
          </View>

          {requiresCode ? (
            <View className="flex-row items-center">
              <View
                className={`w-6 h-6 rounded-full items-center justify-center mr-3 ${
                  pickupCode.length === 5 ? "bg-primary/10" : "bg-gray-300"
                }`}>
                <Feather name="check" size={14} color="white" />
              </View>
              <Text className="text-foreground-primary flex-1">
                Pickup code entered
              </Text>
            </View>
          ) : null}

          <View className="flex-row items-center">
            <View className="w-6 h-6 bg-primary/10 rounded-full items-center justify-center mr-3">
              <Feather name="check" size={14} color="white" />
            </View>
            <Text className="text-foreground-primary flex-1">
              Sender contact confirmed
            </Text>
          </View>
        </View>
      </View>

      <View className="flex-col gap-1">
        <Button
          size="lg"
          disabled={!canSubmit}
          isLoading={pickupMutation.isPending}
          text="Confirm Pickup"
          variant="theme"
          onPress={handleConfirm}
        />
        {pickupMutation.error?.message && (
          <Text className="text-destructive text-center px-8 font-semibold">
            {pickupMutation.error?.message}
          </Text>
        )}
        <View className="flex-row items-center justify-center gap-2 mt-2">
          <Feather name="lock" color={colors.foregroundMuted} />
          <Text className="text-foreground-muted text-xs">
            This photo is encrypted and secured
          </Text>
        </View>
      </View>
    </CustomModalWrapper>
  );
}
