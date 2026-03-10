import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { Feather } from "@expo/vector-icons";
import React, { memo } from "react";
import { View } from "react-native";

interface NotificationEmptyStateProps {
  title?: string;
  subtitle?: string;
}

export const NotificationEmptyState = memo(
  ({
    title = "No notifications",
    subtitle = "You're all caught up!",
  }: NotificationEmptyStateProps) => {
    const { colors } = useThemeColor();

    return (
      <View className="flex-1 items-center justify-center px-8 py-16">
        <View className="w-32 h-32 rounded-full bg-background-primary items-center justify-center mb-6">
          <Feather name="bell-off" size={48} color={colors.foregroundPrimary} />
        </View>
        <ThemeText className="text-foreground font-bold fx__nt-raleway-bold text-lg text-center mb-2">
          {title}
        </ThemeText>
        <ThemeText className="text-foreground-primary text-sm text-center">
          {subtitle}
        </ThemeText>
      </View>
    );
  }
);

NotificationEmptyState.displayName = "NotificationEmptyState";
