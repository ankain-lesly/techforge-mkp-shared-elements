import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import type React from "react";
import {
  Controller,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { Pressable, Text, TextInput, TextInputProps, View } from "react-native";

// FormInput (React Hook Form integration) --- unchanged
export interface FormInputProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> extends Omit<ControllerProps<TFieldValues, TName>, "render"> {
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  keyboardType?:
  | "default"
  | "email-address"
  | "numeric"
  | "phone-pad"
  | "decimal-pad";
  multiline?: boolean;
  numberOfLines?: number;
  leftIcon?: keyof typeof Feather.glyphMap;
  rightIcon?: keyof typeof Feather.glyphMap;
  onRightIconPress?: () => void;
  className?: string;
  inputClassName?: string;
  secureTextEntry?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
}

export function FormInput<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  label,
  placeholder,
  disabled = false,
  keyboardType = "default",
  multiline = false,
  numberOfLines,
  leftIcon,
  rightIcon,
  onRightIconPress,
  className,
  inputClassName,
  secureTextEntry = false,
  autoCapitalize = "sentences",
  control,
  name,
  rules,
  ...controllerProps
}: FormInputProps<TFieldValues, TName>) {
  const { colors } = useThemeColor();

  return (
    <View className={cn("", className)}>
      {label && (
        <Text className="text-md_ font-semibold text-foreground mb-2">{label}</Text>
      )}
      <Controller
        control={control}
        name={name}
        rules={rules}
        {...controllerProps}
        render={({
          field: { onChange, onBlur, value },
          fieldState: { error },
        }) => (
          <View>
            <View className="relative">
              {leftIcon && (
                <View className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
                  <Feather name={leftIcon} size={20} color={colors.foregroundPrimary} />
                </View>
              )}

              <TextInput
                value={value || ""}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={placeholder}
                placeholderTextColor={colors.foregroundMuted}
                editable={!disabled}
                keyboardType={keyboardType}
                multiline={multiline}
                numberOfLines={numberOfLines}
                secureTextEntry={secureTextEntry}
                autoCapitalize={autoCapitalize}
                className={cn(
                  "border-2 rounded-2xl text-foreground text-base bg-background",
                  "focus:border-foreground-muted/50",
                  leftIcon ? "pl-12" : "pl-4",
                  rightIcon ? "pr-12" : "pr-4",
                  multiline ? "py-4" : "py-4",
                  error ? "border-destructive" : "border-border",
                  disabled && "opacity-50",
                  inputClassName
                )}
              />

              {rightIcon && (
                <Pressable
                  onPress={onRightIconPress}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-10"
                  hitSlop={8}>
                  <Feather name={rightIcon} size={20} color={colors.foregroundPrimary} />
                </Pressable>
              )}
            </View>
            {error && (
              <Text className="text-sm text-destructive mt-1" selectable>
                {error.message}
              </Text>
            )}
          </View>
        )}
      />
    </View>
  );
}

// -------------------------------------
// FormInputSimple (no hook form events)
// -------------------------------------
export interface FormInputSimpleProps extends TextInputProps {
  value?: string;
  onChangeText?: (text: string) => void;
  onBlur?: () => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  keyboardType?:
  | "default"
  | "email-address"
  | "numeric"
  | "phone-pad"
  | "decimal-pad";
  multiline?: boolean;
  numberOfLines?: number;
  leftIcon?: keyof typeof Feather.glyphMap;
  rightIcon?: keyof typeof Feather.glyphMap;
  onRightIconPress?: () => void;
  className?: string;
  inputClassName?: string;
  secureTextEntry?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  errorText?: string;
}

export function FormInputSimple({
  value,
  onChangeText,
  onBlur,
  label,
  placeholder,
  disabled = false,
  keyboardType = "default",
  multiline = false,
  numberOfLines,
  leftIcon,
  rightIcon,
  onRightIconPress,
  className,
  inputClassName,
  secureTextEntry = false,
  autoCapitalize = "sentences",
  errorText,
  ...props
}: FormInputSimpleProps) {
  const { colors } = useThemeColor();

  return (
    <View className={cn("", className)}>
      {label && (
        <Text className="text-md_ font-semibold text-foreground mb-2">{label}</Text>
      )}
      <View>
        <View className="relative">
          {leftIcon && (
            <View className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
              <Feather name={leftIcon} size={20} color={colors.foregroundPrimary} />
            </View>
          )}

          <TextInput
            value={value ?? ""}
            onChangeText={onChangeText}
            onBlur={onBlur}
            placeholder={placeholder}
            placeholderTextColor={colors.foregroundMuted}
            editable={!disabled}
            keyboardType={keyboardType}
            multiline={multiline}
            numberOfLines={numberOfLines}
            secureTextEntry={secureTextEntry}
            autoCapitalize={autoCapitalize}
            className={cn(
              "border-2 border-border rounded-2xl text-foreground text-base_ bg-background",
              "focus:border-foreground-muted/50",
              leftIcon ? "pl-12" : "pl-4",
              rightIcon ? "pr-12" : "pr-4",
              multiline ? "py-4" : "py-4",
              disabled && "opacity-50",
              inputClassName
            )}
            {...props}
          />

          {rightIcon && (
            <Pressable
              onPress={onRightIconPress}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10"
              hitSlop={8}>
              <Feather name={rightIcon} size={20} color={colors.foregroundPrimary} />
            </Pressable>
          )}
        </View>
        {errorText && (
          <Text className="text-sm text-destructive mt-1" selectable>
            {errorText}
          </Text>
        )}
      </View>
    </View>
  );
}
