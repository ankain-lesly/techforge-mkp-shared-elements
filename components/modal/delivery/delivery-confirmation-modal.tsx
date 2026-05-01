import { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { useConfirmDelivery } from "@/@package/shared/lib/api/delivery.query";
import { LToast } from "@/@package/shared/lib/toast-config";
import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import { Text, TextInput, View } from "react-native";

interface DeliveryData {
  deliveryId: string;
  orderNumber?: string;
  customerName?: string;
}

export default function DeliveryConfirmationModal({
  data,
  onComplete,
}: LeeModalProps<DeliveryData>) {
  const [pin, setPin] = useState(["", "", "", "", ""]);
  const { colors } = useThemeColor();
  const inputs = useRef<Array<TextInput | null>>([]);
  const confirmMutation = useConfirmDelivery("complete")

  const handlePinChange = (text: string, index: number) => {
    const newPin = [...pin];
    newPin[index] = text.slice(-1);
    setPin(newPin);

    // Auto-focus next input
    if (text && index < 4) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !pin[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleConfirm = async () => {
    const fullPin = pin.join("");
    if (fullPin.length < 5) return;

    const formData = new FormData();
    formData.append("deliveryCode", fullPin);

    try {
      await confirmMutation.mutateAsync({ deliveryId: data.deliveryId, formData });
      LToast.success("Delivery completed successfully!");
      onComplete();
    } catch {
      // LToast.error(error?.message || "Invalid security code");
    }
  };

  const isComplete = pin.every(digit => digit !== "");

  return (
    <CustomModalWrapper nudge closeBtn>
      <View className="items-center mb-8">
        <ThemeText className="text-xl font-bold text-center">Final Delivery Check</ThemeText>
        <Text className="text-foreground-muted text-center mt-2 px-6">
          Ask {data.customerName || "the customer"} for a 5-digit code to verify and complete Order #{data.orderNumber}
        </Text>
      </View>

      <View className="flex-row justify-center gap-2 mb-10">
        {pin.map((digit, index) => (
          <TextInput
            key={index}
            ref={ref => { inputs.current[index] = ref; }}
            className={cn(
              "w-16 h-16 rounded-2xl border-2 text-center text-2xl font-bold bg-background-primary",
              digit ? "border-foreground/50 text-foreground" : "border-border text-foreground"
            )}
            keyboardType="number-pad"
            maxLength={1}
            value={digit}
            onChangeText={text => handlePinChange(text, index)}
            onKeyPress={e => handleKeyPress(e, index)}
            placeholder="•"
            placeholderTextColor={colors.foregroundMuted}
          />
        ))}
      </View>

      <View className="flex-col gap-1">
        <Button size="sm" disabled={!isComplete || confirmMutation.isPending} isLoading={confirmMutation.isPending} text="Validate Code" variant="theme" onPress={handleConfirm} />
        {confirmMutation.error && (
          <Text className="text-destructive text-center px-8 font-semibold">{confirmMutation.error?.message}</Text>
        )}

        <View className="flex-row items-center justify-center gap-2 mt-2">
          <Feather name="lock" color={colors.foregroundMuted} />
          <Text className="text-foreground-muted text-xs">End to end verification</Text>
        </View>
      </View>
    </CustomModalWrapper>
  );
}
