import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { getLocations } from "@/@package/shared/lib/delivery-utils";
import { Delivery } from "@/@package/shared/types/schema";
import { Feather, Ionicons, MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { View } from "react-native";

interface PremiumMapSectionProps {
  delivery: Delivery;
}

export const PremiumMapSection = ({ delivery }: PremiumMapSectionProps) => {
  const { colors } = useThemeColor();
  const { pickup, dropoff } = getLocations(delivery);

  // const handleNavigate = () => {
  //   openGoogleOrAppleMaps(pickup, dropoff);
  // };

  return (
    <View className="gap-5">
      <View className="px-6 py-4">
        <View className="flex-row items-center justify-between mb-4">
          <ThemeText className="text-lg font-bold text-foreground fx__nt-raleway-bold">
            Live Tracking
          </ThemeText>
          {/* <TouchableOpacity onPress={handleNavigate} className="flex-row items-center bg-primary/10 px-3 py-1.5 rounded-full">
            <Feather name="navigation" size={14} color={colors.primary} />
            <ThemeText className="text-[10px] font-bold text-primary ml-1.5 uppercase">Open Maps</ThemeText>
          </TouchableOpacity> */}
        </View>

        <View className="relative rounded-4xl overflow-hidden gap-4 p-4 bg-foreground/5 border border-foreground/5 shadow-inner">
          {/* Map Placeholder */}
          <View className="rounded-2xl h-40 w-full items-center justify-center border border-border overflow-hidden bg-background-primary">
            {/* Placeholder for actual MapView or static map image */}
            <Ionicons name="map" size={40} color={colors.border} />
            <View className="absolute">
              <MaterialIcons
                name="location-on"
                size={36}
                color={colors.foregroundMuted}
              />
            </View>
          </View>

          {/* Map Placeholder Graphic */}
          <View className="absolute inset-0 items-center justify-center opacity-10">
            <MaterialIcons name="map" size={100} color={colors.foreground} />
          </View>

          {/* Address Overlays */}
          <View className="absolute_top-4_left-4_right-4 gap-2">
            <GlassOverlay
              icon="shopping-bag"
              label="Pickup"
              address={pickup?.address}
            />
            <GlassOverlay
              icon="map-pin"
              label="Drop-off"
              address={dropoff?.address}
              color={colors.primary}
            />
          </View>

          {/* Route Line Placeholder */}
          <View className="absolute_ h-12 bg-background-primary/80 border border-white/20 rounded-2xl flex-row items-center px-4 backdrop-blur-lg">
            <Feather name="truck" size={16} color={colors.primary} />
            <ThemeText className="text-xs font-bold text-foreground flex-1 ml-3">
              Courier is en route to drop-off
            </ThemeText>
            <ThemeText className="text-[10px] font-bold text-primary uppercase">
              Active
            </ThemeText>
          </View>
        </View>
      </View>
    </View>
  );
};

const GlassOverlay = ({ icon, label, address, color }: any) => {
  const { colors } = useThemeColor();
  return (
    <View className="flex-row items-center bg-background-primary border border-white/50 p-2.5 rounded-2xl shadow-sm backdrop-blur-md">
      <View
        className="size-8 rounded-xl items-center justify-center"
        style={{ backgroundColor: `${color || colors.foregroundMuted}15` }}>
        <Feather
          name={icon}
          size={14}
          color={color || colors.foregroundMuted}
        />
      </View>
      <View className="flex-1 ml-3">
        <ThemeText className="text-sm font-bold text-foreground-muted uppercase tracking-wider">
          {label}
        </ThemeText>
        <ThemeText
          className="text-xs font-bold text-foreground"
          numberOfLines={2}>
          {address || "—"}
        </ThemeText>
      </View>
    </View>
  );
};
