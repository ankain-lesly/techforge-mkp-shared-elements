import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import {
  Controller,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { Pressable, Text, TextInput, TextInputProps, View } from "react-native";
import { FeatherIconType } from "./button";

/* ------------------------------------------------ */
/* BaseInputProps                                   */
/* ------------------------------------------------ */

interface BaseInputProps extends TextInputProps {
  notes?: string;
  label?: string;
  disabled?: boolean;

  // leftIcon?: keyof typeof Feather.glyphMap;
  // rightIcon?: keyof typeof Feather.glyphMap;

  leftIcon?: React.ReactElement | FeatherIconType;
  rightIcon?: React.ReactElement | FeatherIconType;

  onRightIconPress?: () => void;

  className?: string;
  inputClassName?: string;

  errorText?: string;

  showCharacterCount?: boolean;

  nextInputRef?: React.RefObject<TextInput>;

  isPassword?: boolean;
}

/* ------------------------------------------------ */
/* BaseInput                                        */
/* ------------------------------------------------ */

function BaseInput({
  label,
  notes,
  disabled,
  leftIcon,
  rightIcon,
  onRightIconPress,
  className,
  inputClassName,
  textAlignVertical = "top",
  errorText,
  showCharacterCount,
  maxLength,
  nextInputRef,
  isPassword,
  accessibilityLabel,
  accessibilityHint,
  value,
  ...props
}: BaseInputProps) {
  const { colors } = useThemeColor();

  const inputRef = useRef<TextInput>(null);

  const [secure, setSecure] = useState(isPassword);

  const togglePassword = () => {
    setSecure((prev) => !prev);
  };

  const characterLength = value?.toString().length ?? 0;

  // Render Icons
  const renderIcon = (
    icon: React.ReactElement | FeatherIconType,
  ): React.ReactElement => {
    if (typeof icon === "string") {
      return (
        <Feather
          name={icon}
          size={18}
          color={errorText ? colors.destructive : colors.foregroundMuted}
        />
      );
    }
    return icon;
  };
  return (
    // <KeyboardStickyView offset={{ closed: 0, opened: 0 }}>
    <View className={cn("", className)}>
      {label && (
        <Text className="text-base font-semibold text-foreground mb-2 px-2">
          {label}
        </Text>
      )}

      <View>
        <View className="relative">
          {leftIcon && (
            <View className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
              {renderIcon(leftIcon)}
            </View>
          )}

          <TextInput
            ref={inputRef}
            value={String(value ?? "")}
            editable={!disabled}
            placeholderTextColor={colors.foregroundMuted}
            secureTextEntry={secure}
            maxLength={maxLength}
            accessibilityLabel={accessibilityLabel ?? label}
            accessibilityHint={accessibilityHint}
            accessible
            returnKeyType={nextInputRef ? "next" : "done"}
            onSubmitEditing={() => nextInputRef?.current?.focus()}
            className={cn(
              "border-[1.5px] rounded-xl text-foreground text-base bg-background-primary py-3 focus:border-primary",
              leftIcon ? "pl-12" : "pl-4",
              rightIcon || isPassword ? "pr-12" : "pr-4",
              errorText
                ? "border-destructive focus:border-destructive/50"
                : "border-foreground/30",
              disabled && "opacity-50",
              props.multiline && "min-h-25",
              inputClassName,
            )}
            textAlignVertical={textAlignVertical}
            {...props}
          />

          {/* Password Toggle */}
          {isPassword && (
            <Pressable
              onPress={togglePassword}
              className="absolute right-4 top-1/2 -translate-y-1/2"
              hitSlop={10}
            >
              <Feather
                name={secure ? "eye-off" : "eye"}
                size={20}
                color={colors.foregroundPrimary}
              />
            </Pressable>
          )}

          {/* Custom Right Icon */}
          {!isPassword && rightIcon && (
            <Pressable
              onPress={onRightIconPress}
              className="absolute right-4 top-1/2 -translate-y-1/2"
              hitSlop={10}
            >
              {renderIcon(rightIcon)}
            </Pressable>
          )}
        </View>

        {/* Notes */}
        {notes && (
          <Text
            className={cn(
              "text-sm mt-1 px-2 font-semibold",
              errorText ? "text-foreground-muted" : "text-foreground-muted",
            )}
          >
            {notes}
          </Text>
        )}
        {/* Error */}
        {errorText && (
          <Text className="text-sm text-destructive mt-1 px-2 font-semibold">
            {errorText}
          </Text>
        )}

        {/* Character Counter */}
        {showCharacterCount && maxLength && (
          <Text className="text-xs text-muted-foreground mt-1 text-right">
            {characterLength} / {maxLength}
          </Text>
        )}
      </View>
    </View>
    // </KeyboardStickyView>
  );
}

/* ------------------------------------------------ */
/* FormInputProps                                   */
/* ------------------------------------------------ */

export interface FormInputProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>
  extends
    Omit<ControllerProps<TFieldValues, TName>, "render" | "defaultValue">,
    Omit<BaseInputProps, "value" | "onChangeText" | "onBlur"> {
  value?: string;
  onChangeText?: (text: string) => void;
  onBlur?: () => void;
}

/* ------------------------------------------------ */
/* FormInput Component                              */
/* ------------------------------------------------ */

export function FormInput<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(props: FormInputProps<TFieldValues, TName>) {
  const {
    control,
    name,
    rules,
    value,
    onChangeText,
    onBlur,
    errorText,
    ...rest
  } = props;

  /* RHF MODE */

  if (control && name) {
    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({
          field: { onChange, onBlur: rhfBlur, value },
          fieldState: { error },
        }) => (
          <BaseInput
            {...rest}
            value={value}
            onChangeText={onChange}
            onBlur={rhfBlur}
            errorText={error?.message}
          />
        )}
      />
    );
  }

  /* STANDALONE MODE */

  return (
    <BaseInput
      {...rest}
      value={value}
      onChangeText={onChangeText}
      onBlur={onBlur}
      errorText={errorText}
    />
  );
}

export const FormInputSimple = BaseInput;
