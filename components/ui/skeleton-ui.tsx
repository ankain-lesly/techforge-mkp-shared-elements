import { cn } from "@/@package/shared/lib/utils";
import React from "react";
import { DimensionValue, View, ViewStyle } from "react-native";

interface SkeletonUIProps {
  style?: ViewStyle;
  className?: string;
  children?: React.ReactNode;
  height?: DimensionValue;
  width?: DimensionValue;
  widthPercentage?: number; // 0 - 1
}

export function SkeletonUI({
  style = {},
  className,
  children,
  height = 14,
  width,
  widthPercentage,
}: SkeletonUIProps) {
  const computedWidth: DimensionValue = widthPercentage
    ? `${widthPercentage * 100}%`
    : width || "auto";

  return (
    <View
      className={cn(
        "bg-dark-deep/20 dark:bg-dark-deep/10 animate-pulse rounded-full",
        className
      )}
      style={{ height, width: computedWidth, ...style }}>
      {children}
    </View>
  );
}
