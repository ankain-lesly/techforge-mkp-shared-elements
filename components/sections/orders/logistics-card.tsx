import { Badge } from "@/@package/shared/components/badge";
import Avatar from "@/@package/shared/components/ui/avatar";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { formatDate, formatFullAddress, openPhoneNumber } from "@/@package/shared/lib/utils";
import { Delivery, Order } from "@/@package/shared/types/schema";
import { Feather, FontAwesome, MaterialIcons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { TouchableOpacity, View } from "react-native";

interface LogisticsCardProps {
  order: Order;
  delivery?: Delivery;
  isDelivery?: boolean;
}

export const CustomerCard = ({
  order,
  delivery,
  isDelivery,
}: LogisticsCardProps) => {
  const { colors } = useThemeColor();
  const isDeliveryMode = isDelivery ?? order?.type === "delivery";

  const location = useMemo(() => {
    if (delivery || order?.delivery) {
      const addr = (delivery || order?.delivery)?.locations?.find((l) =>
        isDeliveryMode ? l.type === "dropoff" : l.type === "pickup",
      );
      return {
        address: addr?.address,
        landmark: null,
      };
    }
  }, [order, delivery, isDeliveryMode]);

  const user = order.user;
  const instructions = delivery?.instructions || order?.customerNote;

  return (
    <View className="px-6 gap-6">
      {/* Customer Section */}
      <View>
        <ThemeText className="text-lg font-bold text-foreground fx__nt-raleway-bold mb-4">
          Customer Info
        </ThemeText>
        <View className="bg-card border border-foreground/5 p-4 rounded-3xl shadow-sm">
          <View className="flex-row items-center">
            <Avatar uri={user?.avatarUrl} size={48} className="rounded-full" />
            <View className="flex-1 ml-4">
              <ThemeText className="text-base font-bold text-foreground">
                {user?.firstName} {user?.lastName}
              </ThemeText>
              <ThemeText className="text-xs text-foreground-muted">
                Member since {formatDate(user?.createdAt!)}
              </ThemeText>
            </View>
            <TouchableOpacity
              onPress={() => openPhoneNumber(user?.phone)}
              className="size-11 rounded-2xl bg-foreground/5 items-center justify-center">
              <Feather name="phone" size={18} color="grey" />
            </TouchableOpacity>
          </View>

          {location && (
            <View className="mt-4 pt-4 border-t border-foreground/5 flex-row">
              <View className="size-8 rounded-full bg-foreground/5 items-center justify-center mr-3">
                <MaterialIcons
                  name="location-on"
                  size={16}
                  color={colors.foregroundMuted}
                />
              </View>
              <View className="flex-1">
                <ThemeText className="text-xs font-bold text-foreground uppercase tracking-wider mb-1">
                  Delivery Address
                </ThemeText>
                <ThemeText className="text-sm text-foreground leading-5">
                  {location.address}
                </ThemeText>
                {location.landmark && (
                  <ThemeText className="text-xs text-foreground-muted mt-1 italic">
                    &quot;{location.landmark}&quot;
                  </ThemeText>
                )}
              </View>
            </View>
          )}

          {instructions && (
            <View className="mt-4 pt-4 border-t border-foreground/5 flex-row">
              <View className="size-8 rounded-full bg-foreground items-center justify-center mr-3">
                <MaterialIcons
                  name="message"
                  size={16}
                  color={colors.background}
                />
              </View>
              <View className="flex-1">
                <ThemeText className="text-xs font-bold text-foreground uppercase tracking-wider mb-1">
                  Customer Instructions
                </ThemeText>
                <ThemeText className="text-sm text-foreground-muted leading-5">
                  &quot;{instructions}&quot;
                </ThemeText>
              </View>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export const VendorCard = ({ order, delivery, isDelivery }: LogisticsCardProps) => {
  const { colors } = useThemeColor();
  const isDeliveryMode = isDelivery ?? order?.type === "delivery";

  const location = useMemo(() => {
    if (delivery || order?.delivery) {
      const addr = (delivery || order?.delivery)?.locations?.find((l) =>
        isDeliveryMode ? l.type === "pickup" : l.type === "dropoff",
      );
      return {
        address: addr?.address,
      };
    }

    return {
      address: formatFullAddress(order?.vendor?.addresses?.[0])
    }
  }, [order, delivery, isDeliveryMode]);

  const vendor = delivery?.vendor || order?.vendor;

  if (!vendor) return null;

  return (
    <View className="px-6 gap-6">
      {/* Vendor Section */}
      <View>
        <View className="bg-card border border-foreground/5 p-4 rounded-3xl shadow-sm">
          <View className="flex-row items-center">
            <Avatar uri={vendor.logoUrl} size={48} className="rounded-full" />
            <View className="flex-1 ml-4">
              <ThemeText className="text-xs font-semibold uppercase text-foreground-muted">
                Delivo Vendor
              </ThemeText>
              <ThemeText className="text-base font-bold text-foreground">
                {vendor.name}
              </ThemeText>
              <Badge className="gap-2 bg-foreground/5 border-0 self-start mt-1 px-2 py-0.5 rounded-md">
                <FontAwesome name="star" size={10} color="#F59E0B" />
                <ThemeText className="text-[10px] text-foreground-muted font-medium">
                  {vendor.rating > 0 ? vendor.rating.toFixed(1) : "New"} Rating
                </ThemeText>
              </Badge>
            </View>
            <TouchableOpacity
              onPress={() => openPhoneNumber(vendor.phone!)}
              className="size-11 rounded-2xl bg-foreground/5 items-center justify-center">
              <Feather name="phone" size={18} color="grey" />
            </TouchableOpacity>
          </View>

          {location && (
            <View className="mt-4 pt-4 border-t border-foreground/5 flex-row">
              <View className="size-8 rounded-full bg-foreground/5 items-center justify-center mr-3">
                <MaterialIcons
                  name="store"
                  size={16}
                  color={colors.foregroundMuted}
                />
              </View>
              <View className="flex-1">
                <ThemeText className="text-xs font-bold text-foreground uppercase tracking-wider mb-1">
                  Pickup Address
                </ThemeText>
                <ThemeText className="text-sm text-foreground leading-5">
                  {location.address}
                </ThemeText>
              </View>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

interface CourierCardProps {
  delivery?: Delivery;
}

export const CourierCard = ({ delivery }: CourierCardProps) => {
  const { colors } = useThemeColor();
  // const driver = delivery.driver;

  const driver = useMemo(() => {
    // if(delivery.delivery) then get driver info
    if (delivery?.driver)
      return {
        avatar: delivery.driver.logoUrl,
        name: delivery.driver.name,
        phone: delivery.driver.phone,
        // description: "Delivery Agent",
        deliveries: delivery.driver?._count?.deliveries || 0,
        rating: Number(delivery.driver?.rating || 0),
        vehicle: delivery?.driver?.vehicle?.label,
        joinedAt: delivery?.driver?.createdAt,
      };
    if (delivery?.vendor)
      return {
        avatar: delivery.vendor.logoUrl,
        name: delivery.vendor.name,
        phone: delivery.vendor.phone,
        // description: "Vendor Fleet",
        deliveries: delivery.vendor?._count?.deliveries || 0,
        rating: Number(delivery.vendor?.rating || 0),
        vehicle: "Vendor Fleet",
        joinedAt: delivery?.vendor?.createdAt,
      };
    // if(delivery?.vendor) then get vendor info
  }, [delivery]);

  if (!driver) return;

  return (
    <View className="px-6">
      <View className="bg-card border border-foreground/5 rounded-4xl p-6 shadow-sm">
        <View className="flex-row items-center mb-6">
          <View className="relative">
            <Avatar uri={driver.avatar} size={48} className="rounded-full" />
            <View className="absolute -bottom-1 -right-1 bg-white size-6 rounded-full items-center justify-center border border-foreground/5 shadow-sm">
              <FontAwesome name="check-circle" size={10} color="#F59E0B" />
            </View>
          </View>
          <View className="flex-1 ml-4">
            <ThemeText className="text-xs font-semibold text-foreground-muted uppercase">
              Assigned Courier
            </ThemeText>
            <ThemeText className="text-lg font-bold text-foreground">
              {driver.name}
            </ThemeText>
            <Badge className="gap-2 bg-foreground/5 border-0 self-start mt-1 px-2 py-0.5 rounded-md">
              <FontAwesome name="star" size={10} color="#F59E0B" />
              <ThemeText className="text-[10px] text-foreground-muted font-medium _uppercase">
                {/* {driver.rating ? `${driver.rating?.toFixed(1)} Rating` : "No Rating"} */}

                {`${driver.rating > 0 ? driver.rating.toFixed(1) : "New"} - ${driver.deliveries} Deliveries`}
              </ThemeText>
            </Badge>
            {/* <ThemeText className="text-[10px] text-foreground-muted">Delivery Agent</ThemeText> */}
          </View>
          <View className="flex-row gap-2">
            <TouchableOpacity
              onPress={() => openPhoneNumber(driver.phone)}
              className="size-11 rounded-2xl bg-primary items-center justify-center">
              <Feather name="phone" size={18} color="white" />
            </TouchableOpacity>
            <TouchableOpacity className="size-11 rounded-2xl bg-foreground/5 items-center justify-center">
              <Feather
                name="message-circle"
                size={18}
                color={colors.foreground}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View className="flex-row items-center justify-around py-4 border-t border-foreground/5">
          <StatItem
            label="Deliveries"
            value={driver.deliveries?.toLocaleString() || "0"}
          />
          <View className="w-px h-8 bg-foreground/5" />
          <StatItem label="Vehicle" value={driver.vehicle || "Motorcycle"} />
          <View className="w-px h-8 bg-foreground/5" />
          <StatItem
            label="Joined"
            value={new Date(driver.joinedAt).getFullYear().toString()}
          />
        </View>
      </View>
    </View>
  );
};

const StatItem = ({ label, value }: any) => (
  <View className="items-center">
    <ThemeText className="text-[10px] font-bold text-foreground-muted uppercase tracking-wider mb-1">
      {label}
    </ThemeText>
    <ThemeText className="text-sm font-bold text-foreground">{value}</ThemeText>
  </View>
);
