import { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { VerificationCodeInput } from "@/@package/shared/components/ui/verification-code-input";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { useConfirmDelivery } from "@/@package/shared/lib/api/delivery.query";
import { cn } from "@/@package/shared/lib/utils";
import { DeliveryFeePaymentMethod } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { RenderXAFCard } from "../../common";

interface DeliveryData {
  deliveryId: string;
  orderNumber?: string;
  customerName?: string;
  feePaymentMethod?: DeliveryFeePaymentMethod;
  netDeliveryFee?: number;
}

export default function DeliveryConfirmationModal({
  data,
  onComplete,
}: LeeModalProps<DeliveryData>) {
  const [code, setCode] = useState("");
  const { colors } = useThemeColor();
  const confirmMutation = useConfirmDelivery("complete");
  const [feeCollected, setFeeCollected] = useState(false);

  const requiresCodCollection =
    data.feePaymentMethod === "cash_on_delivery" &&
    (data.netDeliveryFee ?? 0) > 0;

  const handleConfirm = async () => {
    if (code.length < 5) return;
    if (requiresCodCollection && !feeCollected) return;

    const formData = new FormData();
    formData.append("deliveryCode", code);

    if (requiresCodCollection) {
      formData.append("deliveryFeeCollected", "true");
    }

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
  const canSubmit = isComplete && (!requiresCodCollection || feeCollected);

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

      {requiresCodCollection ? (
        <View className="bg-warning/10 border border-warning/30 rounded-2xl p-4 mb-6">
          <ThemeText className="text-foreground font-semibold fx__nt-raleway-semibold text-sm text-center">
            Collect delivery fee in cash
          </ThemeText>
          <View className="items-center mt-2">
            <RenderXAFCard
              amount={data.netDeliveryFee ?? 0}
              amtClassName="text-foreground font-bold fx__nt-raleway-bold text-lg"
              xafClassName="text-xs"
            />
          </View>
          <Pressable
            onPress={() => setFeeCollected((prev) => !prev)}
            className="flex-row items-center gap-3 mt-4">
            <View
              className={cn(
                "w-5 h-5 rounded-md border-2 items-center justify-center",
                feeCollected
                  ? "border-primary bg-primary"
                  : "border-foreground/25 bg-background",
              )}>
              {feeCollected ? (
                <Feather name="check" size={12} color={colors.background} />
              ) : null}
            </View>
            <ThemeText className="text-foreground text-sm flex-1">
              I collected the delivery fee in cash from the customer
            </ThemeText>
          </Pressable>
        </View>
      ) : null}

      <View className="bg-card border border-border p-6 rounded-xl mb-8">
        <View className="flex-row items-start">
          <View className="w-10 h-10 bg-primary/10 rounded-full items-center justify-center mr-4">
            <Feather name="check-circle" size={20} color={colors.primary} />
          </View>
          <View className="flex-1">
            <Text className="text-foreground font-semibold mb-2">
              Delivery Instructions
            </Text>
            <Text className="text-foreground leading-6">
              1. Hand over the package to the recipient{"\n"}
              2. Take a photo or get a signature{"\n"}
              3. Confirm delivery completion
              {requiresCodCollection
                ? "\n4. Collect the delivery fee in cash from the customer"
                : ""}
            </Text>
          </View>
        </View>
      </View>

      <View className="flex-col gap-1">
        <Button
          disabled={!canSubmit || confirmMutation.isPending}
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
