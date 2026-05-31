import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import React from "react";
import { ActivityIndicator, View, ViewProps } from "react-native";

export interface ScreenLoadingStateProps extends ViewProps {
  label?: string;
  minHeight?: number;
  size?: "small" | "large";
}

export function ScreenLoadingState({
  label,
  minHeight = 200,
  size = "large",
  className,
  style,
  ...props
}: ScreenLoadingStateProps) {
  const { colors } = useThemeColor();

  return (
    <View
      className={cn("items-center justify-center gap-3 px-8", className)}
      style={[{ minHeight }, style]}
      {...props}
    >
      <ActivityIndicator
        size={size}
        color={colors.foregroundMuted}
      />
      {label ? (
        <ThemeText className="text-sm font-semibold text-foreground-muted text-center">
          {label}
        </ThemeText>
      ) : null}
    </View>
  );
}
