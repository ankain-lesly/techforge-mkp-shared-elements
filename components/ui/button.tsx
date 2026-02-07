import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { useThemeColor } from "../../hooks/useThemeColor";

// Define the props interface for the Button component
type ButtonSizes = "xs" | "sm" | "md" | "lg";
type ButtonVariants = "primary" | "secondary" | "danger" | "outline" | "ghost";

type IconType = keyof typeof Feather.glyphMap;
interface ButtonProps {
  onPress?: (e: any) => void;
  text?: string;
  children?: React.ReactElement;
  variant?: ButtonVariants;
  size?: ButtonSizes;
  isLoading?: boolean;
  disabled?: boolean;
  disableLoadingActivity?: boolean;
  className?: string;
  textClassName?: string;
  leftIcon?: React.ReactElement | IconType;
  rightIcon?: React.ReactElement | IconType;
}

const Button: React.FC<ButtonProps> = ({
  onPress,
  text,
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  disableLoadingActivity = false,
  className = "",
  textClassName = "",
  leftIcon,
  rightIcon,
}) => {
  // Base styles for the button
  const { colors } = useThemeColor();
  const baseButtonStyles =
    "items-center flex-row rounded-2xl px-8 gap-x-2 items-center justify-center _active:bg-dark-deep/20";
  const baseTextStyles = "font-semibold";

  // Variant-specific styles
  const variantStyles: Record<ButtonVariants, string> = {
    primary: "bg-dark",
    secondary: "bg-light-soft",
    danger: "bg-danger",
    outline: "border border-dark/60 bg-transparent",
    ghost: "bg-transparent",
  };
  // Variant-specific styles
  const iconColors: Record<ButtonVariants, string> = {
    primary: colors.light,
    secondary: colors.lightSoft,
    danger: "#ffffff",
    outline: colors.darkSoft,
    ghost: colors.dark,
  };

  const variantTextColors: Record<ButtonVariants, string> = {
    primary: "text-light",
    secondary: "text-dark",
    danger: "text-dark",
    outline: "text-dark",
    ghost: "text-dark",
  };

  // Size-specific styles
  const sizeStyles: Record<ButtonSizes, string> = {
    xs: "h-8 _py-2 px-4",
    sm: "h-10 _py-2 px-4",
    md: "h-12 _py-3 px-6",
    lg: "h-12 _py-4 px-8",
  };

  const sizeTextStyles: Record<ButtonSizes, string> = {
    xs: "text-xs",
    sm: "text-sm",
    md: "text-base",
    lg: "text-base",
  };

  // Disabled styles
  const disabledButtonStyles = "opacity-50";
  const disabledTextColors = "text-gray-400";

  // Combine all styles
  const buttonClasses = [
    baseButtonStyles,
    variantStyles[variant],
    sizeStyles[size],
    isLoading || disabled ? disabledButtonStyles : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // Text classes
  const textClasses = [
    baseTextStyles,
    variantTextColors[variant],
    sizeTextStyles[size],
    isLoading || disabled ? disabledTextColors : "",
    textClassName,
  ]
    .filter(Boolean)
    .join(" ");

  // Render Icons
  const renderIcon = (
    icon: React.ReactElement | IconType
  ): React.ReactElement => {
    if (typeof icon === "string") {
      return <Feather name={icon} size={18} color={iconColors[variant]} />;
    }
    return icon;
  };
  return (
    <TouchableOpacity
      onPress={onPress}
      className={cn(buttonClasses)}
      disabled={isLoading || disabled}
      activeOpacity={0.7}>
      {isLoading && !disableLoadingActivity ? (
        <View className="flex-row items-center justify-center size-8 bg-light rounded-full">
          <ActivityIndicator color={colors.darkSoft} size="small" />
        </View>
      ) : children ? (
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
          <Text className={cn(textClasses)} numberOfLines={1}>
            {text}
          </Text>
          {rightIcon && renderIcon(rightIcon)}
        </>
      )}
    </TouchableOpacity>
  );
};

export default Button;
