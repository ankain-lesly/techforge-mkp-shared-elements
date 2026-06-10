import { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { VerificationCodeInput } from "@/@package/shared/components/ui/verification-code-input";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { useConfirmDelivery } from "@/@package/shared/lib/api/delivery.query";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Text, View } from "react-native";

interface DeliveryData {
  deliveryId: string;
  orderNumber?: string;
  customerName?: string;
}

export default function DeliveryConfirmationModal({
  data,
  onComplete,
}: LeeModalProps<DeliveryData>) {
  const [code, setCode] = useState("");
  const { colors } = useThemeColor();
  const confirmMutation = useConfirmDelivery("complete");

  const handleConfirm = async () => {
    if (code.length < 5) return;

    const formData = new FormData();
    formData.append("deliveryCode", code);

    try {
      await confirmMutation.mutateAsync({
        deliveryId: data.deliveryId,
        formData,
      });
      onComplete();
    } catch {
      // Error shown via confirmMutation.error
    }
  };

  const isComplete = code.length === 5;

  return (
    <CustomModalWrapper nudge closeBtn>
      <View className="items-center mb-8">
        <ThemeText className="text-xl font-bold text-center">
          Final Delivery Check
        </ThemeText>
        <Text className="text-foreground-muted text-center mt-2 px-6">
          Ask {data.customerName || "the customer"} for a 5-digit code to verify
          and complete Order #{data.orderNumber}
        </Text>
      </View>

      <VerificationCodeInput
        value={code}
        onChange={setCode}
        length={5}
        className="mb-10"
      />

      <View className="bg-primary/10 p-6 rounded-xl mb-8">
        <View className="flex-row items-start">
          <View className="w-10 h-10 bg-green-100 rounded-full items-center justify-center mr-4">
            <Feather name="check-circle" size={20} color="#10B981" />
          </View>
          <View className="flex-1">
            <Text className="text-green-900 font-semibold mb-2">
              Delivery Instructions
            </Text>
            <Text className="text-green-800 leading-6">
              1. Hand over the package to the recipient{"\n"}
              2. Take a photo or get a signature{"\n"}
              3. Confirm delivery completion
            </Text>
          </View>
        </View>
      </View>

      <View className="flex-col gap-1">
        <Button
          disabled={!isComplete || confirmMutation.isPending}
          isLoading={confirmMutation.isPending}
          text="Validate Code"
          variant="theme"
          onPress={handleConfirm}
        />
        {confirmMutation.error && (
          <Text className="text-destructive text-center px-8 font-semibold">
            {confirmMutation.error?.message}
          </Text>
        )}

        <View className="flex-row items-center justify-center gap-2 mt-2">
          <Feather name="lock" color={colors.foregroundMuted} />
          <Text className="text-foreground-muted text-xs">
            End to end verification
          </Text>
        </View>
      </View>
    </CustomModalWrapper>
  );
}
