import {
  EmptyCampaignSvg,
  EmptyCouponSvg,
  EmptyDeliveriesSvg,
  EmptyNotificationsSvg,
  EmptyOrdersSvg,
  EmptyProductsSvg,
  EmptySearchSvg,
  EmptyWalletSvg,
  ErrorNetworkSvg,
} from "@/@package/shared/components/ui/illustrations/illustration-svg";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import React from "react";
import { View, ViewProps } from "react-native";

export type IllustrationVariant =
  | "orders"
  | "products"
  | "wallet"
  | "search"
  | "notifications"
  | "campaign"
  | "coupon"
  | "deliveries"
  | "network";

const ILLUSTRATION_MAP: Record<
  IllustrationVariant,
  React.ComponentType<{ width?: number; height?: number; color: string; accentColor?: string }>
> = {
  orders: EmptyOrdersSvg,
  products: EmptyProductsSvg,
  wallet: EmptyWalletSvg,
  search: EmptySearchSvg,
  notifications: EmptyNotificationsSvg,
  campaign: EmptyCampaignSvg,
  coupon: EmptyCouponSvg,
  deliveries: EmptyDeliveriesSvg,
  network: ErrorNetworkSvg,
};

export interface IllustrationProps extends ViewProps {
  variant: IllustrationVariant;
  width?: number;
  height?: number;
}

export function Illustration({
  variant,
  width = 160,
  height = 107,
  className,
  style,
  ...props
}: IllustrationProps) {
  const { colors } = useThemeColor();
  const Component = ILLUSTRATION_MAP[variant];

  return (
    <View
      className={cn("items-center justify-center", className)}
      style={style}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      {...props}
    >
      <Component
        width={width}
        height={height}
        color={colors.foregroundMuted}
        accentColor={colors.primary}
      />
    </View>
  );
}
