import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import RNDateTimePicker, {
  type DateTimePickerEvent
} from "@react-native-community/datetimepicker";
import { format, isValid, parseISO } from "date-fns";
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
  type ViewProps
} from "react-native";

/* ------------------------------------------------ */
/* Types                                            */
/* ------------------------------------------------ */

// type PickerMode = IOSNativeProps['mode'] | AndroidNativeProps['mode'];
type PickerMode = "date" | "time"

export interface BaseDateProps extends Omit<ViewProps, "value" | "onChange"> {
  label?: string;
  notes?: string;
  disabled?: boolean;
  // placeholder?: string;

  // Value handling
  value?: Date | string | null;
  onChange?: (value: string) => void;
  onBlur?: () => void;

  // Validation/Error
  errorText?: string;
  className?: string;
  inputClassName?: string;

  // Date Picker Configuration
  mode?: PickerMode;
  minimumDate?: Date;
  maximumDate?: Date;
  minuteInterval?: number;

  // Display Options
  displayFormat?: string; // date-fns format string
  // clearable?: boolean;

  // Icons
  leftIcon?: React.ReactNode;
  hideErrorText?: boolean;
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

const getDisplayFormat = (mode: PickerMode): string => {
  switch (mode) {
    case "time":
      return "h:mm a";
    // case "datetime":
    //   return "MMM d, yyyy h:mm a";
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
  // placeholder: _placeholder,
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
  // clearable,
  leftIcon,
  hideErrorText,
  ...props
}: BaseDateProps) {
  const { colors } = useThemeColor();
  const [showPicker, setShowPicker] = useState(false);

  const placeholder = useMemo(() => {
    // if (_placeholder) return _placeholder;

    const now = new Date();

    if (mode === "time") return format(now, "HH:mm");       // "13:00"
    if (mode === "date") return format(now, "MMM dd, yyyy"); // "Apr 18, 2026"

    // return "Select date";
    return format(now, "MMM dd, yyyy"); // "Apr 18, 2026"
  }, [mode]);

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
      // case "datetime":
      //   return "calendar";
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
          const outputValue = selectedDate.toISOString()
          onChange?.(outputValue);
          onBlur?.();
        }
      } else {
        // iOS: onChange fires for every change
        // We keep picker open and wait for dismissal
        if (selectedDate) {
          const outputValue = selectedDate.toISOString()
          onChange?.(outputValue);
        }
      }
    },
    [onChange, onBlur]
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

  // const handleClear = useCallback(
  //   (e: GestureResponderEvent) => {
  //     e.stopPropagation?.();
  //     // onChange?.(null);
  //     onBlur?.();
  //   },
  //   [onChange, onBlur]
  // );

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
          <Text className="text-base font-semibold text-foreground mb-2">
            {label}
          </Text>
        )}

        <View>
          <View
            className={cn(
              "border-[1.5px] rounded-2xl bg-background-primary__ overflow-hidden",
              leftIcon && "flex-row items-center",
              errorText ? "border-destructive" : "border-foreground/40",
              disabled && "opacity-50",
              showPicker && "border-primary",
              inputClassName
            )}
          >
            {leftIcon && (
              <View className="pl-4">{leftIcon}</View>
            )}

            {/* <View className="flex-1"> */}
            <RNDateTimePicker
              value={dateValue || new Date()}
              mode={mode}
              // disabled={disabled}
              minimumDate={minimumDate}
              maximumDate={maximumDate}
              minuteInterval={minuteInterval}
              onChange={handleDateChange}
              onTouchEnd={handleDismiss}
              display="spinner"
              style={{
                height: 48,
              }}
            // textColor={colors.foreground}
            />
            {/* </View> */}

            {/* {clearable && dateValue && !disabled && (
              <Pressable
                onPress={handleClear}
                hitSlop={10}
                className="pr-4"
              >
                <Feather name="x" size={18} color={colors.foregroundMuted} />
              </Pressable>
            )} */}
          </View>

          {/* Notes */}
          {notes && (
            <Text
              className={cn(
                "text-sm mt-1 px-1 font-semibold",
                errorText ? "text-foreground-muted" : "text-foreground-muted"
              )}
            >
              {notes}
            </Text>
          )}

          {/* Error */}
          {errorText && !hideErrorText && (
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
        <Text className="text-base font-semibold text-foreground mb-2">
          {label}
        </Text>
      )}

      <View>
        <Pressable
          onPress={handleOpenPicker}
          disabled={disabled}
          className={cn(
            "border-[1.5px] rounded-xl bg-background-primary__ py-3 px-4 flex-row items-center",
            leftIcon ? "pl-12" : "pl-4",
            errorText
              ? "border-destructive"
              : "border-foreground/40 active:border-primary",
            disabled && "opacity-50",
            showPicker && "border-primary"
          )}
        >
          {leftIcon ? (
            <View className="absolute left-4 top-1/2 -translate-y-1/2">
              {leftIcon}
            </View>
          ) : (
            <View className="mr-3">
              <Feather
                name={defaultIcon}
                size={18}
                color={colors.foregroundMuted}
              />
            </View>
          )}

          <Text
            className={cn(
              "flex-1 text-sm",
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

          {/* {clearable && dateValue && !disabled && (
            <Pressable
              onPress={handleClear}
              hitSlop={10}
              className="ml-2"
            >
              <Feather name="x" size={18} color={colors.foregroundMuted} />
            </Pressable>
          )} */}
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
              errorText ? "text-foreground-muted" : "text-foreground-muted"
            )}
          >
            {notes}
          </Text>
        )}

        {/* Error */}
        {errorText && !hideErrorText && (
          <Text className="text-sm text-destructive mt-1 px-1 font-semibold">
            {errorText}
          </Text>
        )}
      </View>
    </View>
  );
}

/* ------------------------------------------------ */
/* FormDatePickerProps                                    */
/* ------------------------------------------------ */

export interface FormDatePickerProps<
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
  errorText?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
}

/* ------------------------------------------------ */
/* FormDatePicker Component                               */
/* ------------------------------------------------ */

export function FormDatePicker<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(props: FormDatePickerProps<TFieldValues, TName>) {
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
            onChange={(v) => rhfOnChange(v)}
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

export const FormDatePickerSimple = BaseDate;
