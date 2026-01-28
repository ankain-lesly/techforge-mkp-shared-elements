import * as React from "react";
import { Text, TextProps } from "react-native";
import { cn } from "../lib/utils";

type BadgeVariant =
  | "default"
  | "secondary"
  | "success"
  | "destructive"
  | "warning"
  | "outline";

interface BadgeProps extends TextProps {
  variant?: BadgeVariant;
}

const badgeVariants: Record<BadgeVariant, string> = {
  // Use app theme variables from global.css (tailwind/uniwind config)
  default: "bg-theme text-light hover:bg-theme/90",
  secondary: "bg-theme-secondary text-light hover:bg-theme-secondary/90",
  success: "bg-success text-light hover:bg-success/90",
  destructive: "bg-danger text-light hover:bg-danger/90",
  warning: "bg-warning text-light hover:bg-warning/90",
  outline: "border border-border text-foreground bg-transparent",
};

export const Badge = ({
  className,
  children,
  variant = "default",
  ...props
}: BadgeProps) => {
  return (
    <Text
      className={cn(
        "flex flex-row justify-center items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        badgeVariants[variant],
        className
      )}
      {...props}>
      {children}
    </Text>
  );
};

Badge.displayName = "Badge";
