import { LeeModalProps } from '@/@package/shared/components/modal/core/lee-modal-hook';
import { CustomModalWrapper } from '@/@package/shared/components/ui/custom-modal';
import { useThemeColor } from '@/@package/shared/hooks/useThemeColor';
import { RenderXAFCard } from '@/components/common';
import LottieView from 'lottie-react-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
// import { MotiView } from 'moti';
// import ConfettiCannon from 'react-native-confetti-cannon';

export interface SuccessModalProps {
    earnings: {
        total: string | number;
        base: string | number;
        tip: string | number;
    };
}

export function DeliverySuccessModal({ onComplete, data }: LeeModalProps<SuccessModalProps>) {
    const { colors } = useThemeColor();
    const { earnings } = data

    return (
        // {/* {visible && <ConfettiCannon count={50} origin={{ x: -10, y: 0 }} fadeOut />} */}
        <CustomModalWrapper
            className="bg-card rounded-t-[32px] overflow-hidden"
            contentClassName='justify-center_ items-center pb-safe'
        >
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
                    <SummaryLine label="Base Pay" value={<RenderXAFCard
                        amount={earnings.base}
                        amtClassName="text-sm font-bold text-foreground"
                        xafClassName="text-[10px] font-bold"
                        toFixed
                    />} colors={colors} />
                    <SummaryLine label="Tip" value={<RenderXAFCard
                        amount={earnings.tip}
                        amtClassName="text-sm font-bold text-foreground"
                        xafClassName="text-[10px] font-bold"
                        toFixed
                    />} colors={colors} />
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
                className="bg-primary w-full py-4 rounded-2xl items-center shadow-lg shadow-primary/30"
            >
                <Text className="text-white font-bold text-base">Back to Deliveries</Text>
            </TouchableOpacity>
        </CustomModalWrapper>
    );
}

const SummaryLine = ({ label, value, colors }: any) => (
    <View className="flex-row justify-between items-center">
        <Text className="text-foreground-muted text-sm">{label}</Text>
        {typeof value === "string" ? (
            <Text className="text-foreground font-medium text-sm">{value}</Text>
        ) : value}
    </View>
);