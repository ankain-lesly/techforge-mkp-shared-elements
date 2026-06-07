import Button, { ButtonProps } from "@/@package/shared/components/ui/button";
import { IconCircle } from "@/@package/shared/components/ui/icon-circle";
import {
  Illustration,
  IllustrationVariant,
} from "@/@package/shared/components/ui/illustration";
import { ScreenLoadingState } from "@/@package/shared/components/ui/screen-loading-state";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { View, ViewProps } from "react-native";

export type EmptyStateIcon = keyof typeof Feather.glyphMap;

export interface ScreenEmptyStateProps extends ViewProps {
  title: string;
  description?: string;
  variant?: IllustrationVariant;
  /** Custom illustration (e.g. app SVG). Takes precedence over `variant`. */
  illustration?: React.ReactNode;
  icon?: EmptyStateIcon;
  action?: ButtonProps;
  isLoading?: boolean;
  loadingLabel?: string;
  useIllustration?: boolean;
}

export function ScreenEmptyState({
  title,
  description,
  variant,
  illustration,
  icon,
  action,
  isLoading = false,
  loadingLabel,
  useIllustration = true,
  className,
  style,
  ...props
}: ScreenEmptyStateProps) {
  const { colors } = useThemeColor();

  if (isLoading) {
    return (
      <ScreenLoadingState
        label={loadingLabel ?? "Loading..."}
        className={className}
        style={style}
        {...props}
      />
    );
  }

  const showCustomIllustration = !!illustration;
  const showVariantIllustration =
    useIllustration && !!variant && !showCustomIllustration;
  const showIcon = icon && !showCustomIllustration && !showVariantIllustration;

  return (
    <View
      className={cn("py-12 items-center px-8", className)}
      style={style}
      {...props}>
      {showCustomIllustration ? (
        <View className="mb-4 items-center">{illustration}</View>
      ) : null}
      {showVariantIllustration && variant ? (
        <Illustration variant={variant} className="mb-4" />
      ) : null}
      {showIcon ? (
        <IconCircle className="mb-4">
          <Feather name={icon} size={32} color={colors.foregroundMuted} />
        </IconCircle>
      ) : null}
      <ThemeText className="text-base font-bold text-foreground text-center mb-2">
        {title}
      </ThemeText>
      {description ? (
        <ThemeText className="max-w-xs text-sm text-foreground-muted text-center mb-6">
          {description}
        </ThemeText>
      ) : null}
      {action && <Button size="sm" variant="primary" {...action} />}
    </View>
  );
}
