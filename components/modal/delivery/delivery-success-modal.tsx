import {
  LeeModalProps,
  useLeeModal,
} from "@/@package/shared/components/modal/core/lee-modal-hook";
import {
  EmojiRating,
  FEEDBACK_EMOJIS,
  FeedbackModal,
} from "@/@package/shared/components/modal/feedback-modal";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import LottieView from "lottie-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import { RenderXAFCard } from "../../common";

import React from "react";

export interface SuccessModalProps {
  earnings: {
    total: string | number;
    base: string | number;
    tip: string | number;
  };
  deliveryId?: string;
  orderId?: string;
  orderNumber?: string;
}

export function DeliverySuccessModal({
  onComplete,
  data,
}: LeeModalProps<SuccessModalProps>) {
  const { colors } = useThemeColor();
  const modal = useLeeModal();

  const { earnings, deliveryId, orderId, orderNumber } = data;

  const openFeedbackModal = (rating: number) => {
    modal.show({
      component: FeedbackModal,
      presentation: "bottomFullScreen",
      data: {
        rating,
        deliveryId,
        orderId,
        orderNumber,
        label: "Great job completing delivery!",
        message: orderNumber
          ? `How was your experience with order #${orderNumber}?`
          : "How was your overall experience with this delivery?",
      },
    });
  };

  return (
    <CustomModalWrapper
      closeBtn
      className="bg-card rounded-t-4xl overflow-hidden"
      contentClassName="justify-center_ items-center pb-safe">
      {/* Animated Illustration */}
      <LottieView
        // ref={animationRef}
        source={require("@/@package/shared/assets/lottie/success.json")}
        autoPlay
        loop={true}
        style={{
          width: 150,
          height: 150,
        }}
      />

      <Text className="text-2xl font-bold text-foreground mb-2 text-center">
        Delivery Successful!
      </Text>
      <Text className="text-foreground-muted text-sm text-center mb-4">
        Great job! Your delivery is complete.
      </Text>

      {/* Earnings Card */}
      <View className="w-full items-center bg-background-primary/50 rounded-3xl px-6 py-4 mb-4 border border-border/50">
        <RenderXAFCard
          amount={earnings.total}
          amtClassName="text-4xl font-bold text-primary"
          xafClassName="text-xs font-bold text-primary"
          toFixed
        />

        <View className="border-t w-full border-border/50 pt-4 mt-2 gap-y-2">
          <SummaryLine
            label="Base Pay"
            value={
              <RenderXAFCard
                amount={earnings.base}
                amtClassName="text-sm font-bold text-foreground"
                xafClassName="text-[10px] font-bold"
                toFixed
              />
            }
            colors={colors}
          />
          <SummaryLine
            label="Tip"
            value={
              <RenderXAFCard
                amount={earnings.tip}
                amtClassName="text-sm font-bold text-foreground"
                xafClassName="text-[10px] font-bold"
                toFixed
              />
            }
            colors={colors}
          />
          <View className="border-t border-dashed border-border/50 pt-3 flex-row justify-between items-center">
            <Text className="font-bold text-foreground">Total</Text>
            <RenderXAFCard
              amount={earnings.total}
              amtClassName="text-base font-bold text-foreground text-primary"
              xafClassName="text-[10px] font-bold text-primary"
              toFixed
            />
          </View>
        </View>
      </View>

      <TouchableOpacity
        onPress={onComplete}
        className="bg-primary w-full py-4 rounded-2xl items-center shadow-lg shadow-primary/30">
        <Text className="text-white font-bold text-base">
          FInd More Deliveries
        </Text>
      </TouchableOpacity>

      {/* Rating Request */}
      <View className="p-6 w-full mb-4">
        <EmojiRating
          onRate={(rating) => {
            openFeedbackModal(rating);
          }}
          emojis={FEEDBACK_EMOJIS.filter((_, i) => i % 2 === 0)}
        />
        <Text className="text-lg text-foreground font-semibold text-center">
          How was this delivery?
        </Text>
      </View>
    </CustomModalWrapper>
  );
}

const SummaryLine = ({ label, value, colors }: any) => (
  <View className="flex-row justify-between items-center">
    <Text className="text-foreground-muted text-sm">{label}</Text>
    {typeof value === "string" ? (
      <Text className="text-foreground font-medium text-sm">{value}</Text>
    ) : (
      value
    )}
  </View>
);
