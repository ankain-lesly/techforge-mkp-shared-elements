import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import type React from "react";
import { Text, View } from "react-native";
import { Picker } from "@react-native-picker/picker";
import type { ControllerProps, FieldPath, FieldValues } from "react-hook-form";
import { Controller } from "react-hook-form";

export interface FormSelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface FormSelectProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> extends Omit<ControllerProps<TFieldValues, TName>, "render"> {
  label?: string;
  placeholder?: string;
  options: FormSelectOption[];
  disabled?: boolean;
  className?: string;
}

export function FormSelect<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  label,
  placeholder = "Select...",
  options,
  disabled = false,
  className,
  control,
  name,
  rules,
  ...controllerProps
}: FormSelectProps<TFieldValues, TName>) {
  const { colors } = useThemeColor();

  return (
    <View className={cn("", className)}>
      {label && (
        <Text className="text-md font-medium text-foreground mb-2">{label}</Text>
      )}
      <Controller
        control={control}
        name={name}
        rules={rules}
        {...controllerProps}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <View>
            <View
              className={cn(
                "border rounded-xl bg-background-primary",
                error ? "border-destructive" : "border-border",
                disabled && "opacity-50",
              )}
            >
              <Picker
                selectedValue={value || ""}
                onValueChange={onChange}
                enabled={!disabled}
                style={{
                  color: colors.foreground,
                }}
              >
                {placeholder && (
                  <Picker.Item label={placeholder} value="" enabled={false} />
                )}
                {options.map((option) => (
                  <Picker.Item
                    key={option.value}
                    label={option.label}
                    value={option.value}
                    enabled={!option.disabled && !disabled}
                  />
                ))}
              </Picker>
            </View>
            {error && (
              <Text className="text-sm text-destructive mt-1">{error.message}</Text>
            )}
          </View>
        )}
      />
    </View>
  );
}
