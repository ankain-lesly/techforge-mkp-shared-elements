import { Badge } from "@/@package/shared/components/badge";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import React, { memo } from "react";
import { View } from "react-native";

interface NotificationGroupHeaderProps {
  title: string;
  count: number;
  isSticky?: boolean;
}

export const NotificationGroupHeader = memo(
  ({ title, count, isSticky = false }: NotificationGroupHeaderProps) => {
    const { colors } = useThemeColor();

    return (
      <View
        className={cn(
          "bg-background px-4 py-2 border-b border-border",
          isSticky && "sticky"
        )}>
        <View className="flex-row items-center justify-between">
          <ThemeText className="flex-1 text-foreground font-bold fx__nt-raleway-bold text-sm">
            {title}
          </ThemeText>
          <Badge
            label={count.toString()}
            color={colors.primary}
            bgColor={colors.primary + "20"}
            size="xs"
          />
        </View>
      </View>
    );
  }
);

NotificationGroupHeader.displayName = "NotificationGroupHeader";
