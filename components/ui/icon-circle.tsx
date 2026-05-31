import { cn } from "@/@package/shared/lib/utils";
import React from "react";
import { View, ViewProps } from "react-native";

export type IconCircleSize = "sm" | "md" | "lg";

const sizeClasses: Record<IconCircleSize, string> = {
  sm: "size-14",
  md: "size-20",
  lg: "size-24",
};

export interface IconCircleProps extends ViewProps {
  children: React.ReactNode;
  size?: IconCircleSize;
  className?: string;
}

export function IconCircle({
  children,
  size = "md",
  className,
  ...props
}: IconCircleProps) {
  return (
    <View
      className={cn(
        "rounded-full bg-background-secondary items-center justify-center",
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </View>
  );
}
