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
import { Picker } from "@react-native-picker/picker";
import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import ActionSheetModal, {
  type ActionSheetAction,
} from "@/@package/shared/components/modal/action-sheet-modal";

/* ------------------------------------------------ */
/* Types                                            */
/* ------------------------------------------------ */

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  group?: string;
}

export interface BaseSelectProps extends Omit<ViewProps, "value" | "onChange"> {
  label?: string;
  notes?: string;
  disabled?: boolean;
  placeholder?: string;
  options: SelectOption[];
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  onBlur?: () => void;
  errorText?: string;
  className?: string;
  inputClassName?: string;

  // Behavior
  mode?: "picker" | "action-sheet" | "auto";
  selectionMode?: "single" | "multiple";
  searchable?: boolean;
  clearable?: boolean;

  // Icons
  leftIcon?: React.ReactNode;
}

/* ------------------------------------------------ */
/* Helper: Detect if native picker is reliable      */
/* ------------------------------------------------ */

const isNativePickerReliable = Platform.OS === "ios";

/* ------------------------------------------------ */
/* BaseSelect Component                             */
/* ------------------------------------------------ */

function BaseSelect({
  label,
  notes,
  disabled,
  placeholder = "Select an option",
  options,
  value,
  onChange,
  onBlur,
  errorText,
  className,
  inputClassName,
  mode = "auto",
  selectionMode = "single",
  clearable,
  leftIcon,
  ...props
}: BaseSelectProps) {
  const { colors } = useThemeColor();
  const { open: openModal } = useLeeModal();
  const [isPickerFocused, setIsPickerFocused] = useState(false);

  // Determine which UI to use
  const useNativePicker = mode === "picker" || (mode === "auto" && isNativePickerReliable);

  // Normalize value to array for internal handling
  const selectedValues = useMemo(() => {
    if (selectionMode === "multiple") {
      return Array.isArray(value) ? value : value ? [value] : [];
    }
    return value ? [value as string] : [];
  }, [value, selectionMode]);

  // Get display label for the selected value(s)
  const displayLabel = useMemo(() => {
    if (selectedValues.length === 0) return null;
    if (selectionMode === "multiple" && selectedValues.length > 1) {
      return `${selectedValues.length} items selected`;
    }
    const option = options.find((opt) => opt.value === selectedValues[0]);
    return option?.label || selectedValues[0];
  }, [selectedValues, options, selectionMode]);

  // Find the currently selected option
  const selectedOption = useMemo(() => {
    if (selectionMode === "multiple") return null;
    return options.find((opt) => opt.value === value) || null;
  }, [options, value, selectionMode]);

  /* ---------------------------------------------- */
  /* Action Sheet Handler                           */
  /* ---------------------------------------------- */

  const handleOpenActionSheet = useCallback(async () => {
    if (disabled) return;

    const actions: ActionSheetAction[] = options.map((opt) => ({
      id: opt.value,
      title: opt.label,
      isSelected: selectedValues.includes(opt.value),
      isMuted: opt.disabled,
      featherIcon: selectedValues.includes(opt.value) ? "check" : undefined,
    }));

    // Add clear option if clearable and has selection
    if (clearable && selectedValues.length > 0) {
      actions.unshift({
        id: "__clear__",
        title: "Clear selection",
        featherIcon: "x",
        isMuted: true,
      });
    }

    const result = await openModal<string>({
      component: ActionSheetModal,
      data: {
        title: label || "Select an option",
        subTitle: selectionMode === "multiple" ? "Tap to select multiple" : undefined,
        actions,
      },
    });

    if (result) {
      if (result === "__clear__") {
        onChange?.(selectionMode === "multiple" ? [] : "");
      } else if (selectionMode === "multiple") {
        const newValues = selectedValues.includes(result)
          ? selectedValues.filter((v) => v !== result)
          : [...selectedValues, result];
        onChange?.(newValues);
      } else {
        onChange?.(result);
        onBlur?.();
      }
    }
  }, [disabled, options, selectedValues, selectionMode, clearable, openModal, label, onChange, onBlur]);

  /* ---------------------------------------------- */
  /* Native Picker Change Handler                   */
  /* ---------------------------------------------- */

  const handlePickerChange = useCallback(
    (itemValue: string) => {
      if (itemValue === "__placeholder__") return;
      onChange?.(itemValue);
      onBlur?.();
    },
    [onChange, onBlur]
  );

  /* ---------------------------------------------- */
  /* Render Native Picker UI (iOS primary)          */
  /* ---------------------------------------------- */

  if (useNativePicker) {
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
              isPickerFocused && "border-foreground/50",
              disabled && "opacity-50",
              inputClassName
            )}
          >
            {leftIcon && (
              <View className="pl-4">{leftIcon}</View>
            )}

            <View className="flex-1">
                  <Picker
                    selectedValue={(value as string) || ""}
                    onValueChange={handlePickerChange}
                    enabled={!disabled}
                    onFocus={() => setIsPickerFocused(true)}
                    onBlur={() => {
                      setIsPickerFocused(false);
                      onBlur?.();
                    }}
                    style={{
                      height: 48,
                    }}
                    itemStyle={{
                      fontSize: 16,
                      color: colors.foreground,
                    }}
                  >
                    <Picker.Item
                      label={placeholder}
                      value="__placeholder__"
                      enabled={false}
                      color={colors.foregroundMuted}
                    />
                    {options.map((opt) => (
                      <Picker.Item
                        key={opt.value}
                        label={opt.label}
                        value={opt.value}
                        enabled={!opt.disabled}
                        color={colors.foreground}
                      />
                    ))}
                  </Picker>

            </View>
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
  /* Render Action Sheet Trigger (Android/Web)      */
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
          onPress={handleOpenActionSheet}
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
          {leftIcon && (
            <View className="absolute left-4 top-1/2 -translate-y-1/2">
              {leftIcon}
            </View>
          )}

          <Text
            className={cn(
              "flex-1 text-base",
              displayLabel ? "text-foreground" : "text-foreground-muted"
            )}
            numberOfLines={1}
          >
            {displayLabel || placeholder}
          </Text>

          <Feather
            name="chevron-down"
            size={18}
            color={colors.foregroundMuted}
          />

          {clearable && selectedValues.length > 0 && !disabled && (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onChange?.(selectionMode === "multiple" ? [] : "");
              }}
              hitSlop={10}
              className="ml-2"
            >
              <Feather name="x" size={18} color={colors.foregroundMuted} />
            </Pressable>
          )}
        </Pressable>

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
/* FormSelectProps                                  */
/* ------------------------------------------------ */

export interface FormSelectProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>
  extends Omit<
      ControllerProps<TFieldValues, TName>,
      "render" | "defaultValue"
    >,
    Omit<
      BaseSelectProps,
      "value" | "onChange" | "onBlur" | "errorText"
    > {
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  onBlur?: () => void;
}

/* ------------------------------------------------ */
/* FormSelect Component                             */
/* ------------------------------------------------ */

export function FormSelect<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(props: FormSelectProps<TFieldValues, TName>) {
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
          <BaseSelect
            {...rest}
            value={rhfValue ?? (rest.selectionMode === "multiple" ? [] : "")}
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
    <BaseSelect
      {...rest}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      errorText={errorText}
    />
  );
}

export const FormSelectSimple = BaseSelect;
