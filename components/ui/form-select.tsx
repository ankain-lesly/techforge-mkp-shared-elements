import ActionSheetModal, {
  ActionSheetModalProps,
  type ActionSheetAction,
} from "@/@package/shared/components/modal/action-sheet-modal";
import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import React, { useCallback, useMemo, useState } from "react";
import {
  Controller,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { Platform, Pressable, Text, View, type ViewProps } from "react-native";

export interface FormSelectOption<T = string> {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
}

/* ------------------------------------------------ */
/* Types                                            */
/* ------------------------------------------------ */

export interface BaseSelectProps extends Omit<ViewProps, "value" | "onChange"> {
  label?: string;
  notes?: string;
  disabled?: boolean;
  placeholder?: string;
  options: FormSelectOption[];
  value?: string | string[];
  onChange?: (value: FormSelectOption) => void;
  onChangeMultiple?: (value: FormSelectOption[]) => void;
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
  onChangeMultiple,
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
  const modal = useLeeModal();
  const [isPickerFocused, setIsPickerFocused] = useState(false);

  // Determine which UI to use
  const useNativePicker =
    mode === "picker" || (mode === "auto" && isNativePickerReliable);

  // Normalize value to array for internal handling
  // const selectedValues = useMemo(() => {
  //   if (selectionMode === "multiple") {
  //     return Array.isArray(value) ? value : value ? [value] : [];
  //   }
  //   return value ? [value as string] : [];
  // }, [value, selectionMode]);

  // Get display label for the selected value(s)
  // const displayLabel = useMemo(() => {
  //   if (selectedValues.length === 0) return null;
  //   if (selectionMode === "multiple" && selectedValues.length > 1) {
  //     return `${selectedValues.length} items selected`;
  //   }
  //   const option = options.find((opt) => opt.value === selectedValues[0]);
  //   return option?.label || selectedValues[0];
  // }, [selectedValues, options, selectionMode]);

  // Find the currently selected options
  const selectedOptions = useMemo(() => {
    const val = Array.isArray(value) ? value : value ? [value] : [];
    return options.filter((opt) => val.find((v) => v === opt.value)) || [];
  }, [options, value]);

  // Get display label for the selected value(s)
  const displayLabel = useMemo(() => {
    if (selectedOptions.length === 0) return null;
    if (selectionMode === "multiple" && selectedOptions.length > 1) {
      return `${selectedOptions.length} items selected`;
    }
    return selectedOptions[0]?.label || null;
  }, [selectedOptions, selectionMode]);

  /* ---------------------------------------------- */
  /* Action Sheet Handler                           */
  /* ---------------------------------------------- */

  const handleOpenActionSheet = useCallback(async () => {
    if (disabled) return;

    const actions: ActionSheetAction[] = options.map((opt) => ({
      id: opt.value,
      title: opt.label,
      isSelected: !!selectedOptions.find((o) => o.value === opt.value),
      isMuted: opt.disabled,
    }));

    // Add clear option if clearable and has selection
    if (clearable && selectedOptions.length > 0) {
      actions.unshift({
        id: "__clear__",
        title: "Clear selection",
        featherIcon: "x",
        isMuted: true,
      });
    }

    modal.show<ActionSheetModalProps>({
      component: ActionSheetModal,
      data: {
        title: label || "Select an option",
        subTitle:
          selectionMode === "multiple" ? "Tap to select multiple" : undefined,
        actions,
      },
      onComplete: (result: ActionSheetAction) => {
        if (result) {
          if (result.id === "__clear__") {
            // onChange?.(undefined);
            // onChangeMultiple?.([]);
          } else if (selectionMode === "multiple") {
            const selectedOption = options.find((o) => o.value === result.id);
            if (!selectedOption) return;

            const isSelected = selectedOptions.some(
              (o) => o.value === result.id,
            );
            const newOptions = isSelected
              ? selectedOptions.filter((o) => o.value !== result.id)
              : [...selectedOptions, selectedOption];

            onChange?.(newOptions?.[0]);
            onChangeMultiple?.(newOptions);
          } else {
            const selectedOption = options.find((o) => o.value === result.id);
            if (selectedOption) {
              onChange?.(selectedOption);
              onBlur?.();
            }
          }
        }
      },
    });
  }, [
    disabled,
    options,
    selectedOptions,
    selectionMode,
    clearable,
    modal,
    label,
    onChange,
    onChangeMultiple,
    onBlur,
  ]);

  /* ---------------------------------------------- */
  /* Native Picker Change Handler                   */
  /* ---------------------------------------------- */

  const handlePickerChange = useCallback(
    (itemValue: string) => {
      if (itemValue === "__placeholder__") return;
      const selectedOption = options.find((o) => o.value === itemValue);
      if (selectedOption) {
        onChange?.(selectedOption);
        onBlur?.();
      }
    },
    [onChange, onBlur, options],
  );

  /* ---------------------------------------------- */
  /* Render Native Picker UI (iOS primary)          */
  /* ---------------------------------------------- */

  if (useNativePicker) {
    return (
      <View className={cn("", className)} {...props}>
        {label && (
          <Text className="text-base font-semibold text-foreground mb-2 px-2">
            {label}
          </Text>
        )}

        <View>
          <View
            className={cn(
              "border-[1.5px] rounded-xl bg-background-primary overflow-hidden",
              leftIcon && "flex-row items-center",
              errorText ? "border-destructive" : "border-foreground/30",
              isPickerFocused && "border-primary",
              disabled && "opacity-50",
              inputClassName,
            )}
          >
            {leftIcon && <View className="pl-4">{leftIcon}</View>}
            <Picker
              selectedValue={(value as string) || ""}
              onValueChange={handlePickerChange}
              enabled={!disabled}
              onFocus={() => setIsPickerFocused(true)}
              onBlur={() => {
                setIsPickerFocused(false);
                onBlur?.();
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
        <Text className="text-base font-semibold text-foreground mb-2 px-2">
          {label}
        </Text>
      )}

      <View>
        <Pressable
          onPress={handleOpenActionSheet}
          disabled={disabled}
          className={cn(
            "border-[1.5px] rounded-2xl bg-background-primary__ py-3 px-4 flex-row items-center",
            leftIcon ? "pl-12" : "pl-4",
            errorText
              ? "border-destructive"
              : "border-foreground/40 active:border-primary",
            disabled && "opacity-50",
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
              displayLabel ? "text-foreground" : "text-foreground-muted",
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

          {clearable && selectedOptions.length > 0 && !disabled && (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                // onChange?.(undefined);
                // onChangeMultiple?.([]);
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
  extends
    Omit<ControllerProps<TFieldValues, TName>, "render" | "defaultValue">,
    Omit<
      BaseSelectProps,
      // "value" | "onChange" | "onChangeMultiple" | "onBlur" | "errorText"
      ""
    > {
  value?: string | string[];
  // errorText?: string;
  // onChange?: (value: string | string[]) => void;
  // onChangeMultiple?: (value: string[]) => void;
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
    onChangeMultiple,
    onBlur,
    errorText,
    options,
    ...rest
  } = props;

  // Wrapper to convert FormSelectOption to string value for RHF
  const handleChange = useCallback(
    (val: FormSelectOption | FormSelectOption[]) => {
      if (Array.isArray(val)) {
        // const stringValues = val.map(v => v.value);
        onChange?.(val?.[0]);
        onChangeMultiple?.(val);
      } else if (val) {
        onChange?.(val);
        // } else {
        // onChange?.();
      }
    },
    [onChange, onChangeMultiple],
  );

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
            options={options}
            // value={rhfValue ?? (rest.selectionMode === "multiple" ? [] : "")}
            value={rhfValue}
            onChange={(val) => {
              console.log(val);
              rhfOnChange(val.value);
              // handleChange(val)
            }}
            onChangeMultiple={(vals) => {
              console.log(vals);
              rhfOnChange(vals?.map((v) => v.value));
              // handleChange(vals)
            }}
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
      options={options}
      value={value}
      onChange={handleChange}
      onBlur={onBlur}
      errorText={errorText}
    />
  );
}

export const FormSelectSimple = BaseSelect;
