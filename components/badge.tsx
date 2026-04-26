import { StyleProp, Text, View, ViewProps, ViewStyle } from "react-native";
import { cn } from "../lib/utils";

type BadgeVariant =
  | "default"
  | "secondary"
  | "success"
  | "destructive"
  | "warning"
  | "outline";

type BadgeSize = "xs" | "sm" | "md" | "lg";

interface BadgeProps extends ViewProps {
  variant?: BadgeVariant;
  color?: string; // text color override
  bgColor?: string; // background color override
  label?: React.ReactNode; // for label prop style usage
  size?: BadgeSize; // for supporting sizes like "xs"
  textClassName?: string;
  style?: StyleProp<ViewStyle> & {
    color?: string;
  }
}

const badgeVariants: Record<BadgeVariant, string> = {
  default: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-success",
  destructive: "bg-destructive",
  warning: "bg-warning",
  outline: "border border-border bg-transparent",
};

const badgeVariantsText: Record<BadgeVariant, string> = {
  default: "text-white",
  secondary: "text-white",
  success: "text-white",
  destructive: "text-white",
  warning: "text-white",
  outline: "text-foreground",
};

const badgeSizes: Record<BadgeSize, string> = {
  xs: "px-2 py-0.5",
  sm: "px-2.5 py-0.5",
  md: "px-3 py-1",
  lg: "px-4 py-1.5",
};

const textSizes: Record<BadgeSize, string> = {
  xs: "text-[10px]",
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
};

export const Badge = ({
  className,
  children,
  variant = "default",
  label,
  color: _color,
  bgColor,
  size = "sm",
  style,
  textClassName,
  ...props
}: BadgeProps) => {
  const customStyle: any = style ? { ...(style as object) } : {};
  if (bgColor) customStyle.backgroundColor = bgColor;

  const content = label ?? children;
  const color = _color || style?.color

  return (
    <View
      className={cn(
        "flex flex-row justify-center items-center rounded-full transition-colors",
        badgeVariants[variant],
        badgeSizes[size],
        className
      )}
      {...props}
      style={customStyle}>
      {typeof content === "string" || typeof content === "number" ? (
        <Text
          className={cn(
            "font-medium",
            textSizes[size],
            badgeVariantsText[variant],
            textClassName
          )}
          style={color ? { color } : undefined}>
          {content}
        </Text>
      ) : (
        content
      )}
    </View>
  );
};

Badge.displayName = "Badge";
