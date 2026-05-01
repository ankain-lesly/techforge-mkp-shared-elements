import { Badge } from "@/@package/shared/components/badge";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { getDeliveryStatusConfig } from "@/@package/shared/lib/delivery-utils";
import { Delivery } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

interface DeliveryHeroProps {
  delivery: Delivery;
}

export const DeliveryHero = ({ delivery }: DeliveryHeroProps) => {
  const { colors } = useThemeColor();
  const config = getDeliveryStatusConfig(delivery.status);

  return (
    <Animated.View
      entering={FadeInDown.duration(600)}
      className="px-6 pt-10 pb-12 bg-card rounded-b-[40px] shadow-2xl shadow-primary/20"
    >
      <View className="flex-row justify-between items-start mb-8">
        <View>
          <ThemeText className="text-foreground/60 text-[10px] font-bold uppercase tracking-[2px] mb-1">
            Estimated Delivery
          </ThemeText>
          <ThemeText className="text-foreground text-4xl font-black fx__nt-raleway-bold">
            {delivery.duration ? `${delivery.duration} min` : '—'}
          </ThemeText>
        </View>
        <Badge className="bg-primary px-4 py-2 rounded-full backdrop-blur-md">
          <ThemeText className="text-white text-[10px] font-black uppercase tracking-[1.5px]">
            {delivery.status.replace('_', ' ')}
          </ThemeText>
        </Badge>
      </View>

      <View className="bg-background-primary border border-foreground/20 rounded-3xl p-5 flex-row items-center">
        <View className="size-12 rounded-2xl bg-foreground/20 items-center justify-center">
          <Feather name="navigation" size={24} color="grey" />
        </View>
        <View className="flex-1 ml-4">
          <ThemeText className="text-foreground text-sm font-bold">
            {delivery.distance ? `${delivery.distance} km` : '—'} Distance
          </ThemeText>
          <ThemeText className="text-foreground/70 text-xs">
            Optimized route via Express Way
          </ThemeText>
        </View>
      </View>
    </Animated.View>
  );
};
