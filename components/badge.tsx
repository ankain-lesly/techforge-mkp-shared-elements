import * as React from "react";
import { Text, TextProps, TextStyle } from "react-native";
import { cn } from "../lib/utils";

type BadgeVariant =
  | "default"
  | "secondary"
  | "success"
  | "destructive"
  | "warning"
  | "outline";

type BadgeSize = "xs" | "sm" | "md" | "lg";

interface BadgeProps extends TextProps {
  variant?: BadgeVariant;
  color?: string; // text color override
  bgColor?: string; // background color override
  label?: React.ReactNode; // for label prop style usage
  size?: BadgeSize; // for supporting sizes like "xs"
}

const badgeVariants: Record<BadgeVariant, string> = {
  default: "bg-primary text-background hover:bg-primary/90",
  secondary: "bg-secondary text-background hover:bg-secondary/90",
  success: "bg-success text-background hover:bg-success/90",
  destructive: "bg-destructive text-background hover:bg-destructive/90",
  warning: "bg-warning text-background hover:bg-warning/90",
  outline: "border border-border text-foreground bg-transparent",
};

const badgeSizes: Record<BadgeSize, string> = {
  xs: "px-2 py-0.5 text-[10px]",
  sm: "px-2.5 py-0.5 text-xs",
  md: "px-3 py-1 text-sm",
  lg: "px-4 py-1.5 text-base",
};

export const Badge = ({
  className,
  children,
  variant = "default",
  label,
  color,
  bgColor,
  size = "sm",
  style,
  ...props
}: BadgeProps) => {
  // Dynamically build custom color styles if set
  const customStyle: TextStyle = style ? { ...(style as object) } : {};
  if (color) customStyle.color = color;
  if (bgColor) customStyle.backgroundColor = bgColor;

  return (
    <Text
      className={cn(
        "flex flex-row justify-center items-center rounded-full font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        badgeVariants[variant],
        badgeSizes[size],
        className
      )}
      {...props}
      style={customStyle}>
      {label ?? children}
    </Text>
  );
};

Badge.displayName = "Badge";
