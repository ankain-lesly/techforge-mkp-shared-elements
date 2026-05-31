import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, PressableProps } from "react-native";

export type FabIcon = keyof typeof Feather.glyphMap;

export interface FloatingActionButtonProps extends PressableProps {
  icon?: FabIcon;
  iconSize?: number;
  className?: string;
}

export function FloatingActionButton({
  icon = "plus",
  iconSize = 24,
  className,
  ...props
}: FloatingActionButtonProps) {
  const { colors } = useThemeColor();

  return (
    <Pressable
      className={cn(
        "size-16 bg-foreground rounded-full items-center justify-center shadow-lg active:opacity-90",
        className
      )}
      accessibilityRole="button"
      {...props}
    >
      <Feather name={icon} size={iconSize} color={colors.background} />
    </Pressable>
  );
}
