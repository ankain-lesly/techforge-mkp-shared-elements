import Button from "@/@package/shared/components/ui/button";
import { Feather } from "@expo/vector-icons";
import { Illustration, IllustrationVariant } from "@/@package/shared/components/ui/illustration";
import { IconCircle } from "@/@package/shared/components/ui/icon-circle";
import { ScreenLoadingState } from "@/@package/shared/components/ui/screen-loading-state";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import React from "react";
import { Pressable, View, ViewProps } from "react-native";

export type EmptyStateIcon = keyof typeof Feather.glyphMap;

export interface ScreenEmptyStateAction {
  label: string;
  onPress: () => void;
  /** `soft` = tinted pill; default uses shared Button */
  variant?: "button" | "soft";
}

export interface ScreenEmptyStateProps extends ViewProps {
  title: string;
  description?: string;
  variant?: IllustrationVariant;
  icon?: EmptyStateIcon;
  action?: ScreenEmptyStateAction;
  isLoading?: boolean;
  loadingLabel?: string;
  useIllustration?: boolean;
}

export function ScreenEmptyState({
  title,
  description,
  variant,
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

  const showIllustration = useIllustration && variant;
  const showIcon = icon && !showIllustration;

  return (
    <View
      className={cn("py-12 items-center px-8", className)}
      style={style}
      {...props}
    >
      {showIllustration && variant ? (
        <Illustration variant={variant} className="mb-4" />
      ) : null}
      {showIcon ? (
        <IconCircle className="mb-4">
          <Feather name={icon} size={32} color={colors.foregroundMuted} />
        </IconCircle>
      ) : null}
      <ThemeText className="text-lg font-bold text-foreground text-center mb-2">
        {title}
      </ThemeText>
      {description ? (
        <ThemeText className="text-sm text-foreground-muted text-center mb-6">
          {description}
        </ThemeText>
      ) : null}
      {action ? (
        action.variant === "soft" ? (
          <Pressable
            onPress={action.onPress}
            className="bg-primary/10 px-6 py-3 rounded-2xl min-h-[44px] justify-center"
          >
            <ThemeText className="text-primary font-bold text-center">
              {action.label}
            </ThemeText>
          </Pressable>
        ) : (
          <Button
            text={action.label}
            variant="primary"
            size="sm"
            onPress={action.onPress}
          />
        )
      ) : null}
    </View>
  );
}
