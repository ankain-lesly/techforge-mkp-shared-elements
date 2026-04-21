import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import React, { useCallback, useMemo, useState } from "react";
import {
  Controller,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import {
  Platform,
  Pressable,
  Text,
  View,
  type ViewProps,
} from "react-native";
import RNDateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { format, parseISO, isValid } from "date-fns";

/* ------------------------------------------------ */
/* Types                                            */
/* ------------------------------------------------ */

export type DatePickerMode = "date" | "time" | "datetime";

export interface BaseDateProps extends Omit<ViewProps, "value" | "onChange"> {
  label?: string;
  notes?: string;
  disabled?: boolean;
  placeholder?: string;

  // Value handling
  value?: Date | string | null;
  onChange?: (value: Date | string | null) => void;
  onBlur?: () => void;

  // Validation/Error
  errorText?: string;
  className?: string;
  inputClassName?: string;

  // Date Picker Configuration
  mode?: DatePickerMode;
  minimumDate?: Date;
  maximumDate?: Date;
  minuteInterval?: number;

  // Display Options
  displayFormat?: string; // date-fns format string
  useStringValue?: boolean; // Return ISO string instead of Date object
  clearable?: boolean;

  // Icons
  leftIcon?: React.ReactNode;
}

/* ------------------------------------------------ */
/* Helper Functions                                 */
/* ------------------------------------------------ */

const parseDateValue = (value: Date | string | null | undefined): Date | null => {
  if (!value) return null;
  if (value instanceof Date) return isValid(value) ? value : null;
  if (typeof value === "string") {
    const parsed = parseISO(value);
    return isValid(parsed) ? parsed : null;
  }
  return null;
};

const getDisplayFormat = (mode: DatePickerMode): string => {
  switch (mode) {
    case "time":
      return "h:mm a";
    case "datetime":
      return "MMM d, yyyy h:mm a";
    case "date":
    default:
      return "MMM d, yyyy";
  }
};

/* ------------------------------------------------ */
/* BaseDate Component                               */
/* ------------------------------------------------ */

function BaseDate({
  label,
  notes,
  disabled,
  placeholder = "Select date",
  value,
  onChange,
  onBlur,
  errorText,
  className,
  inputClassName,
  mode = "date",
  minimumDate,
  maximumDate,
  minuteInterval = 1,
  displayFormat,
  useStringValue = true,
  clearable,
  leftIcon,
  ...props
}: BaseDateProps) {
  const { colors } = useThemeColor();
  const [showPicker, setShowPicker] = useState(false);

  // Parse the value to a Date object
  const dateValue = useMemo(() => parseDateValue(value), [value]);

  // Get the display format string
  const formatString = displayFormat || getDisplayFormat(mode);

  // Format the display value
  const displayValue = useMemo(() => {
    if (!dateValue) return null;
    return format(dateValue, formatString);
  }, [dateValue, formatString]);

  // Determine the icon based on mode
  const defaultIcon = useMemo(() => {
    switch (mode) {
      case "time":
        return "clock";
      case "datetime":
        return "calendar";
      case "date":
      default:
        return "calendar";
    }
  }, [mode]);

  /* ---------------------------------------------- */
  /* Date Change Handler                            */
  /* ---------------------------------------------- */

  const handleDateChange = useCallback(
    (event: DateTimePickerEvent, selectedDate?: Date) => {
      // Android: Dismissal returns undefined selectedDate
      // iOS: Changes happen inline, we handle via dismiss

      if (Platform.OS === "android") {
        setShowPicker(false);

        // Android: event.type indicates if selection was made or dismissed
        if (event.type === "set" && selectedDate) {
          const outputValue = useStringValue
            ? selectedDate.toISOString()
            : selectedDate;
          onChange?.(outputValue);
          onBlur?.();
        }
      } else {
        // iOS: onChange fires for every change
        // We keep picker open and wait for dismissal
        if (selectedDate) {
          const outputValue = useStringValue
            ? selectedDate.toISOString()
            : selectedDate;
          onChange?.(outputValue);
        }
      }
    },
    [onChange, onBlur, useStringValue]
  );

  /* ---------------------------------------------- */
  /* iOS Dismiss Handler                              */
  /* ---------------------------------------------- */

  const handleDismiss = useCallback(() => {
    setShowPicker(false);
    onBlur?.();
  }, [onBlur]);

  /* ---------------------------------------------- */
  /* Clear Handler                                    */
  /* ---------------------------------------------- */

  const handleClear = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.stopPropagation?.();
      onChange?.(null);
      onBlur?.();
    },
    [onChange, onBlur]
  );

  /* ---------------------------------------------- */
  /* Open Picker Handler                              */
  /* ---------------------------------------------- */

  const handleOpenPicker = useCallback(() => {
    if (!disabled) {
      setShowPicker(true);
    }
  }, [disabled]);

  /* ---------------------------------------------- */
  /* Render iOS Picker (Inline/Spinner style)       */
  /* ---------------------------------------------- */

  if (Platform.OS === "ios") {
    return (
      <View className={cn("", className)} {...props}>
        {label && (
          <Text className="text-md_ font-semibold text-foreground mb-2">
            {label}
          </Text>
        )}

        <View>
          <View
            className={cn(
              "border-2 rounded-2xl bg-background-primary overflow-hidden",
              leftIcon && "flex-row items-center",
              errorText ? "border-destructive" : "border-border",
              disabled && "opacity-50",
              inputClassName
            )}
          >
            {leftIcon && (
              <View className="pl-4">{leftIcon}</View>
            )}

            <View className="flex-1">
              <RNDateTimePicker
                value={dateValue || new Date()}
                mode={mode}
                disabled={disabled}
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                minuteInterval={minuteInterval}
                onChange={handleDateChange}
                onTouchEnd={handleDismiss}
                display="spinner"
                style={{
                  height: 48,
                }}
                textColor={colors.foreground}
              />
            </View>

            {clearable && dateValue && !disabled && (
              <Pressable
                onPress={handleClear}
                hitSlop={10}
                className="pr-4"
              >
                <Feather name="x" size={18} color={colors.foregroundMuted} />
              </Pressable>
            )}
          </View>

          {/* Notes */}
          {notes && (
            <Text
              className={cn(
                "text-sm mt-1 px-1 font-semibold",
                errorText ? "text-destructive" : "text-foreground-muted"
              )}
            >
              {notes}
            </Text>
          )}

          {/* Error */}
          {errorText && (
            <Text className="text-sm text-destructive mt-1 px-1 font-semibold">
              {errorText}
            </Text>
          )}
        </View>
      </View>
    );
  }

  /* ---------------------------------------------- */
  /* Render Android Picker (Modal style)          */
  /* ---------------------------------------------- */

  return (
    <View className={cn("", className)} {...props}>
      {label && (
        <Text className="text-md_ font-semibold text-foreground mb-2">
          {label}
        </Text>
      )}

      <View>
        <Pressable
          onPress={handleOpenPicker}
          disabled={disabled}
          className={cn(
            "border-2 rounded-2xl bg-background-primary py-3 px-4 flex-row items-center",
            leftIcon ? "pl-12" : "pl-4",
            errorText
              ? "border-destructive"
              : "border-border active:border-foreground/50",
            disabled && "opacity-50"
          )}
        >
          {leftIcon ? (
            <View className="absolute left-4 top-1/2 -translate-y-1/2">
              {leftIcon}
            </View>
          ) : (
            <View className="mr-3">
              <Feather
                name={defaultIcon as any}
                size={18}
                color={colors.foregroundMuted}
              />
            </View>
          )}

          <Text
            className={cn(
              "flex-1 text-base",
              displayValue ? "text-foreground" : "text-foreground-muted"
            )}
            numberOfLines={1}
          >
            {displayValue || placeholder}
          </Text>

          <Feather
            name="chevron-down"
            size={18}
            color={colors.foregroundMuted}
          />

          {clearable && dateValue && !disabled && (
            <Pressable
              onPress={handleClear}
              hitSlop={10}
              className="ml-2"
            >
              <Feather name="x" size={18} color={colors.foregroundMuted} />
            </Pressable>
          )}
        </Pressable>

        {/* Android Modal Picker */}
        {showPicker && (
          <RNDateTimePicker
            value={dateValue || new Date()}
            mode={mode}
            minimumDate={minimumDate}
            maximumDate={maximumDate}
            minuteInterval={minuteInterval}
            onChange={handleDateChange}
            display={mode === "time" ? "clock" : "default"}
          />
        )}

        {/* Notes */}
        {notes && (
          <Text
            className={cn(
              "text-sm mt-1 px-1 font-semibold",
              errorText ? "text-destructive" : "text-foreground-muted"
            )}
          >
            {notes}
          </Text>
        )}

        {/* Error */}
        {errorText && (
          <Text className="text-sm text-destructive mt-1 px-1 font-semibold">
            {errorText}
          </Text>
        )}
      </View>
    </View>
  );
}

/* ------------------------------------------------ */
/* FormDateProps                                    */
/* ------------------------------------------------ */

export interface FormDateProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>
  extends Omit<
      ControllerProps<TFieldValues, TName>,
      "render" | "defaultValue"
    >,
    Omit<
      BaseDateProps,
      "value" | "onChange" | "onBlur" | "errorText"
    > {
  value?: Date | string | null;
  onChange?: (value: Date | string | null) => void;
  onBlur?: () => void;
}

/* ------------------------------------------------ */
/* FormDate Component                               */
/* ------------------------------------------------ */

export function FormDate<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(props: FormDateProps<TFieldValues, TName>) {
  const {
    control,
    name,
    rules,
    value,
    onChange,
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
          field: { onChange: rhfOnChange, onBlur: rhfBlur, value: rhfValue },
          fieldState: { error },
        }) => (
          <BaseDate
            {...rest}
            value={rhfValue ?? null}
            onChange={rhfOnChange}
            onBlur={rhfBlur}
            errorText={error?.message}
          />
        )}
      />
    );
  }

  /* STANDALONE MODE */

  return (
    <BaseDate
      {...rest}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      errorText={errorText}
    />
  );
}

export const FormDateSimple = BaseDate;
