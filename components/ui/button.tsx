import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Href, router } from "expo-router";
import React, { ReactNode } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleProp,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { useThemeColor } from "../../hooks/useThemeColor";
import { ThemeText } from "./theme-text";

// Define the props interface for the Button component
type ButtonSizes = "xs" | "sm" | "md" | "lg";
export type ButtonVariants =
  | "theme"
  | "primary"
  | "secondary"
  | "destructive"
  | "outline"
  | "ghost";

export type FeatherIconType = keyof typeof Feather.glyphMap;

export interface ButtonProps {
  style?: StyleProp<ViewStyle>;
  onPress?: (e: any) => void;
  /**
   * @deprecated no longer user update to {label}
   */
  text?: ReactNode;
  label?: ReactNode;
  children?: React.ReactElement;
  variant?: ButtonVariants;
  size?: ButtonSizes;
  isLoading?: boolean;
  disabled?: boolean;
  disableLoadingActivity?: boolean;
  /** Haptic feedback on press (expo-haptics). Default true. No-op on web. */
  enableHaptics?: boolean;
  href?: Href;
  className?: string;
  textClassName?: string;
  leftIcon?: React.ReactElement | FeatherIconType;
  rightIcon?: React.ReactElement | FeatherIconType;
}

const Button: React.FC<ButtonProps> = ({
  style,
  onPress,
  text: _text,
  label: _label,
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  disableLoadingActivity = false,
  enableHaptics = true,
  className = "",
  textClassName = "",
  leftIcon,
  rightIcon,
  href,
}) => {
  const text = _text || _label;

  const { colors } = useThemeColor();

  const handlePress = (e: any) => {
    if (enableHaptics && Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (href) {
      router.push(href);
    } else {
      onPress?.(e);
    }
  };
  const baseButtonStyles =
    "items-center flex-row rounded-2xl px-8 gap-x-2 items-center justify-center _active:bg-foreground-secondary/20";
  const baseTextStyles = "font-semibold";

  // Variant-specific styles
  const variantStyles: Record<ButtonVariants, string> = {
    theme: disabled ? "bg-primary/60" : "bg-primary",
    primary: disabled ? "bg-foreground/60" : "bg-foreground",
    secondary: disabled ? "bg-background-primary/60" : "bg-background-primary",
    destructive: disabled ? "bg-destructive/60" : "bg-destructive",
    ghost: disabled ? "bg-transparent/60" : "bg-transparent",
    outline: `border-2 border-border bg-transparent ${disabled && "opacity-50"}`,
  };
  // Variant-specific styles
  const iconColors: Record<ButtonVariants, string> = {
    theme: "#ffffff",
    primary: colors.background,
    secondary: colors.foregroundPrimary,
    destructive: "#ffffff",
    outline: colors.foregroundMuted,
    ghost: colors.foregroundMuted,
  };

  const variantTextColors: Record<ButtonVariants, string> = {
    theme: "text-white",
    primary: "text-background",
    secondary: "text-foreground",
    destructive: "text-white",
    outline: "text-foreground-muted",
    ghost: "text-foreground-muted",
  };

  // Size-specific styles
  const sizeStyles: Record<ButtonSizes, string> = {
    xs: "h-8 _py-2 px-4",
    sm: "h-10 _py-2 px-4",
    md: "h-12.5 _py-3 px-6",
    lg: "h-14 _py-4 px-8",
  };

  const sizeTextStyles: Record<ButtonSizes, string> = {
    xs: "text-xs",
    sm: "text-sm",
    md: "text-base",
    lg: "text-base",
  };

  // Disabled styles
  // const disabledButtonStyles = "opacity-80";
  // const disabledTextColors = "";

  // Combine all styles
  const buttonClasses = [
    baseButtonStyles,
    variantStyles[variant],
    sizeStyles[size],
    // isLoading || disabled ? disabledButtonStyles : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // Text classes
  const textClasses = [
    baseTextStyles,
    variantTextColors[variant],
    sizeTextStyles[size],
    // isLoading || disabled ? disabledTextColors : "",
    textClassName,
  ]
    .filter(Boolean)
    .join(" ");

  // Render Icons
  const renderIcon = (
    icon: React.ReactElement | FeatherIconType,
  ): React.ReactElement => {
    if (typeof icon === "string") {
      return <Feather name={icon} size={17} color={iconColors[variant]} />;
    }
    return icon;
  };
  return (
    <TouchableOpacity
      onPress={handlePress}
      className={cn(buttonClasses)}
      disabled={isLoading || disabled}
      activeOpacity={0.7}
      style={style}>
      {isLoading && !disableLoadingActivity ? (
        // <View className="flex-row items-center justify-center size-8 bg-background rounded-full">
        <ActivityIndicator color={iconColors[variant]} size="small" />
      ) : // </View>
      children ? (
        typeof children === "string" || typeof children === "number" ? (
          <Text className={cn(textClasses)} numberOfLines={1}>
            {children}
          </Text>
        ) : (
          children
        )
      ) : (
        <>
          {leftIcon && renderIcon(leftIcon)}
          {typeof text === "string" ? (
            <ThemeText className={cn(textClasses)} numberOfLines={1}>
              {text}
            </ThemeText>
          ) : text ? (
            <View>{text}</View>
          ) : null}
          {rightIcon && renderIcon(rightIcon)}
        </>
      )}
    </TouchableOpacity>
  );
};

export default Button;
