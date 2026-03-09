import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import type React from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

export interface CustomInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  className?: string;
  leftIcon?: keyof typeof Feather.glyphMap;
  rightIcon?: keyof typeof Feather.glyphMap;
  showPasswordToggle?: boolean;
  onTogglePassword?: () => void;
}

export const CustomInput: React.FC<CustomInputProps> = ({
  value,
  onChangeText,
  placeholder,
  label,
  error,
  disabled = false,
  secureTextEntry = false,
  keyboardType = "default",
  className = "",
  leftIcon,
  rightIcon,
  showPasswordToggle = false,
  onTogglePassword,
}) => {
  const { colors } = useThemeColor();
  const getInputClasses = () => {
    const baseClasses =
      "border rounded-xl text-foreground-primary text-lg focus:border-primary bg-background-primary ";
    const stateClasses = error
      ? "border-red-500"
      : disabled
        ? "border-foreground-primary/50 bg-foreground-secondary"
        : "border-foreground-secondary/50";

    const paddingClasses =
      leftIcon || rightIcon || showPasswordToggle
        ? "pl-12 pr-12 py-4"
        : "px-5 py-4";

    return `${baseClasses} ${stateClasses} ${paddingClasses} ${className}`;
  };

  return (
    <View className="">
      {label && (
        <Text className="text-md font-medium text-foreground mb-2">{label}</Text>
      )}
      <View className="relative">
        {/* Left Icon */}
        {leftIcon && (
          <View className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-foreground-primary">
            <Feather name={leftIcon} size={20} color={colors.foregroundPrimary} />
          </View>
        )}

        {/* Text Input */}
        <TextInput
          className={cn(getInputClasses())}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          editable={!disabled}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          placeholderTextColor={colors.foregroundPrimary}
        />

        {/* Right Icon or Password Toggle */}
        {(rightIcon || showPasswordToggle) && (
          <View className="absolute right-4 top-1/2 -translate-y-1/2 z-10">
            {showPasswordToggle ? (
              <TouchableOpacity
                onPress={onTogglePassword}
                className="p-1"
                activeOpacity={0.7}>
                <Feather
                  name={secureTextEntry ? "eye-off" : "eye"}
                  size={20}
                  color={colors.foregroundPrimary}
                />
              </TouchableOpacity>
            ) : (
              <Feather name={rightIcon} size={20} color={colors.foregroundPrimary} />
            )}
          </View>
        )}
      </View>
      {error && <Text className="text-sm text-red-500 mt-1">{error}</Text>}
    </View>
  );
};
