import Button from "@/@package/shared/components/ui/button";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ThemeColorsMap } from "../../constants/colors";
import { ALL_VALUE, cn, isEqual } from "../../lib/utils";
import { CustomModalWrapper } from "../ui/custom-modal-ui";
import { FormSelectOption } from "../ui/form-select";
import { ThemeText } from "../ui/theme-text";
import ActionSheetModal, {
  ActionSheetAction,
  ActionSheetModalProps,
} from "./action-sheet-modal";
import { useLeeModal } from "./core/lee-modal-hook";

interface Props {
  title?: string;
  isDirty?: boolean;
  onClose: () => void;
  children: ReactNode;
  handleApply: () => void;
  handleClear: () => void;
}

export default function FilterModalWrapperModal({
  title = "Filter",
  onClose,
  children,
  handleApply,
  handleClear,
}: Props) {
  const { colors } = useThemeColor();
  return (
    <CustomModalWrapper nudge>
      {/* Header */}
      <View className="flex-row items-center pb-1 justify-between">
        <TouchableOpacity
          onPress={onClose}
          className="w-10 h-10 items-center bg-card rounded-full justify-center">
          <Feather name="x" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <ThemeText className="text-xl">{title}</ThemeText>
        {/* Spacer to center the title */}
        <View className="w-10" />
      </View>

      {/* Content */}
      <ScrollView
        className="py-6 max-h-[70vh]"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 80 }}
      // --
      >
        {children}
      </ScrollView>

      <CustomModalWrapper.Footer>
        <Button
          // disabled={!isDirty}
          onPress={handleApply}
          text="Apply Filter"
          variant="primary"
        />

        <Button
          onPress={handleClear}
          className="mt-2"
          textClassName="text-destructive"
          text="Clear All"
          variant="ghost"
        />
      </CustomModalWrapper.Footer>
    </CustomModalWrapper>
  );
}

// Internal Sub-component forselectable Tags
export const FilterChipText = ({
  label,
  onPress,
  colors,
}: {
  label: string;
  onPress: () => void;
  colors?: ThemeColorsMap;
}) => (
  <Pressable onPress={onPress} className={cn("px-3 py-2")}>
    <ThemeText
      className={cn("text-sm font-semibold fx__nt-raleway-medium text-primary")}
      numberOfLines={1}>
      {label}
    </ThemeText>
  </Pressable>
);
// Internal Sub-component forselectable Tags
export const FilterChip = ({
  label,
  selected = false,
  onSelect,
  disabled = false,
  colors,
}: {
  label: string;
  selected?: boolean;
  onSelect: () => void;
  disabled?: boolean;
  colors?: ThemeColorsMap;
}) => (
  <TouchableOpacity
    disabled={disabled}
    onPress={onSelect}
    className={cn(`px-4 py-2 rounded-2xl border ${selected ? "bg-primary border-primary" : "bg-card border-border"}`, disabled && "opacity-50")}>
    <Text
      className={`text-sm font-medium ${selected ? "text-white" : "text-foreground-muted"}`}>
      {label}
    </Text>
  </TouchableOpacity>
);

// Internal Sub-component forrating selection
export const StarButton = ({
  rating,
  selected,
  onSelect,
  disabled = false,
  colors,
}: {
  rating: number;
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
  colors: ThemeColorsMap;
}) => (
  <TouchableOpacity
    disabled={disabled}
    onPress={onSelect}
    className={cn(`flex-1 flex-row items-center justify-center h-12 rounded-xl border ${selected ? "bg-primary border-primary" : "bg-card border-border"}`, disabled && "opacity-50")}>
    <Text
      className={`text-lg font-extrabold mr-1 ${selected ? "text-white" : "text-foreground"}`}>
      {rating}
    </Text>
    <MaterialIcons
      name="star"
      size={16}
      color={selected ? "white" : colors.warning || "#f59e0b"}
    />
  </TouchableOpacity>
);

// Internal Sub-component for Payment Options/Filters (Radio or Checkbox)
interface OptionsSelectProps {
  label: string;
  description?: string;
  selected: boolean;
  multiple?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}
export const OptionSelect = ({
  label,
  selected,
  multiple,
  description,
  disabled = false,
  onSelect,
}: OptionsSelectProps) => {
  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onSelect}
      className={cn("flex-row items-center p-2.5 rounded-xl bg-card border border-border", selected && "border-primary bg-primary/10", disabled && "opacity-50")}>
      {/* Radio or Checkbox */}
      {multiple && (
        // Checkbox style
        <View
          className={`size-6 rounded-md border-2 items-center justify-center ${selected
            ? "border-primary bg-primary"
            : "border-border bg-transparent"
            }`}>
          {selected && <Feather name="check" size={16} color={"#fff"} />}
        </View>
      )}
      {/* // ) : (
      //   // Radio style
      //   <View
      //     className={`size-5 rounded-full border-2 items-center justify-center ${selected ? "border-primary" : "border-border"
      //       }`}>
      //     {selected && <View className="size-3 rounded-full bg-primary" />}
      //   </View>
      // )} */}
      <View className="flex-1 ml-3">
        <ThemeText className={cn("font-semibold text-foreground", selected && "text-primary")}>
          {label}
        </ThemeText>
        {description && (
          <ThemeText className="text-xs text-foreground-muted mt-0.5">
            {description}
          </ThemeText>
        )}
      </View>

      {!multiple && selected && (
        <View className="size-5 rounded-full border-2 border-primary bg-primary items-center justify-center">
          <Feather name="check" size={14} color={"#fff"} />
        </View>
      )}
    </TouchableOpacity>
  );
};

export type OnSelectProps<T = any> = T | undefined;

interface DropdownFilterOption {
  label: string;
  value: OnSelectProps;
}
interface DropdownFilterButtonProps {
  label: string;
  icon?: keyof typeof Feather.glyphMap;
  type?: "flat" | "compact";
  value?: OnSelectProps;
  options: DropdownFilterOption[];
  onSelect: (value: OnSelectProps) => void;
}

/**
 * Dropdown filter button
 * - Shows `label`
 * - Shows current value as label if selected
 * - Tapping opens a Modal with option list
 */
export function DropdownFilterButton({
  label,
  icon,
  value,
  type = "compact",
  options,
  onSelect,
}: DropdownFilterButtonProps) {
  // const selectedLabel = options.find((o) => o.value === value)?.label || label;
  const [selectedOption, setSelectedOption] = useState<DropdownFilterOption>();

  const modal = useLeeModal();

  useEffect(() => {
    if (value) {
      const i = options.find((o) => isEqual(o.value, value));
      if (i) setSelectedOption(i);
    }
  }, [options, value]);

  const handleSelect = useCallback(() => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    modal.show({
      component: ActionSheetModal,
      presentation: "bottomFullScreen",
      data: {
        subTitle: "Filter By",
        title: `${label}`,
        actions: options.map((option) => ({
          id: option.value,
          title: option.label,
          isSelected: isEqual(option.value, selectedOption?.value),
        })),
      },
      onComplete: ({ id }) => {
        const found = options.find((o) => isEqual(o.value, id) || String(o.value) === String(id));
        if (found) {
          setSelectedOption(found);
          onSelect(found.value);
        }
      },
    });
  }, [modal, label, options, selectedOption?.value, onSelect]);

  const hasValue =
    selectedOption?.value !== undefined && selectedOption?.value !== ALL_VALUE;

  return (
    <>
      <Pressable
        className={cn(
          "flex-row items-center justify-start bg-card px-3 py-2 rounded-full gap-1 border border-border",
          hasValue && "bg-tertiary border-tertiary",
          type === "flat" && "rounded-xl py-3 gap-2",
          icon && type === "flat" && "pl-2",
        )}
        onPress={handleSelect}
        style={{ minWidth: 100 }}>
        {icon && type === "flat" && (
          <Feather
            name={icon}
            size={18}
            color={hasValue ? "#fff" : "#888"}
            style={{ marginLeft: 4 }}
          />
        )}

        <View>
          {hasValue && (
            <ThemeText
              className={cn(
                "text-[8px] text-foreground-muted",
                hasValue ? "text-white" : "text-foreground-muted",
              )}>
              {label}
            </ThemeText>
          )}
          <ThemeText
            className={cn(
              "text-sm font-semibold text-foreground-muted",
              hasValue ? "text-white" : "text-foreground-muted",
            )}>
            {selectedOption?.label || label}
          </ThemeText>
        </View>
        <View className="ml-auto">
          <Feather
            name="chevron-down"
            size={15}
            color={hasValue ? "#fff" : "#888"}
            style={{ marginLeft: 4 }}
          />
        </View>
      </Pressable>
    </>
  );
}

/**
 * FilterChipsGroup Props
 * - label: section title (default: "Category")
 * - chips: list of options ({ id, name, ... })
 * - selectedValues: array of selected values (chip values)
 * - onToggleChip: (option) => void, toggles selection
 * - maxVisible: how many chips to show before the "+X More" chip (default: 7)
 * - onShowMore?: optional callback for showing the rest (if not provided, all chips shown in overflow)
 */
export interface FilterChipsGroupProps<T = any> {
  label?: ReactNode;
  description?: string;
  options: FormSelectOption<T>[];
  values?: T[] | T;
  onOptionChange?: (option: FormSelectOption<T>) => void;
  onMultipleChange?: (option: FormSelectOption<T>[]) => void;
  maxVisible?: number;
  disabled?: boolean;
  className?: string;
}

export const getNewMultiValues = <T = any>(currentValues: any, newValue: T): T[] => {
  const values = Array.isArray(currentValues) ? currentValues : (currentValues ? [currentValues] : []);
  const exists = values.find(v => isEqual(v, newValue));
  if (exists) {
    return values.filter((v) => !isEqual(v, newValue));
  }
  return [...values, newValue];
};

const checkSelected = (value: any, values: any) => {
  // log({ value, values });
  if (Array.isArray(values)) return !!values.find((v) => isEqual(value, v));

  return isEqual(value, values);
};

export const FilterChipsGroup = <T = any>({
  label,
  description,
  disabled,
  options,
  values,
  className,
  onOptionChange,
  maxVisible = 7,
}: FilterChipsGroupProps<T>) => {
  const modal = useLeeModal();

  const visibleChips = useMemo(
    () => options.slice(0, maxVisible),
    [options, maxVisible],
  );
  const remainingCount = options.length - maxVisible;
  const hasOverflow = options.length > maxVisible;

  const onShowMore = useCallback(() => {
    const actions: ActionSheetAction[] = options.map((c) => ({
      id: (typeof c.value === "string" || typeof c.value === "number") ? c.value : String(c.value),
      title: c.label,
      isSelected: checkSelected(c.value, values),
    }));

    modal.show<ActionSheetModalProps>({
      component: ActionSheetModal,
      presentation: "bottomFullScreen",
      data: { title: "Categories", subTitle: "Filter by", actions },
      onComplete: ({ id }) => {
        const found = options.find((a) => isEqual(a.value, id) || String(a.value) === String(id));
        if (found) onOptionChange?.(found);
      },
    });
  }, [options, modal, onOptionChange, values]);

  return (
    <View className={cn(className)}>
      {typeof label === "string" ? (
        <View className="mb-2">
          <ThemeText className="text-sm font-semibold fx__nt-raleway-semibold text-foreground">
            {label}
          </ThemeText>
          {description && (
            <ThemeText className="text-xs text-foreground-muted mt-0.5">
              {description}
            </ThemeText>
          )}
        </View>
      ) : (
        <View>{label}</View>
      )}
      <View className="flex-row flex-wrap gap-1">
        {visibleChips.map((chip) => {
          const isSelected = checkSelected(chip.value, values);
          return (
            <FilterChip
              key={chip.value?.toString()}
              label={chip.label}
              onSelect={() => onOptionChange?.(chip)}
              selected={isSelected}
              disabled={disabled}
            />
          );
        })}
        {hasOverflow && (
          <FilterChipText
            label={`+${remainingCount} More`}
            onPress={onShowMore || (() => { })}
          />
        )}
      </View>
    </View>
  );
};

export const FilterOptionsGroup = <T = any>({
  label,
  description,
  options,
  values,
  disabled = false,
  className,
  onOptionChange,
  multiple,
}: Omit<FilterChipsGroupProps<T>, "maxVisible"> & { multiple?: boolean }) => {

  return (
    <View className={cn(className)}>
      {typeof label === "string" ? (
        <View className="mb-2">
          <ThemeText className="text-base font-semibold fx__nt-raleway-semibold text-foreground">
            {label}
          </ThemeText>
          {description && (
            <ThemeText className="text-xs text-foreground-muted mt-0.5">
              {description}
            </ThemeText>
          )}
        </View>
      ) : (
        <View>{label}</View>
      )}
      <View className="gap-2">
        {options.map((opt) => (
          <OptionSelect
            multiple={multiple}
            key={String(opt.value)}
            label={opt.label}
            description={opt.description}
            disabled={disabled}
            selected={checkSelected(opt.value, values)}
            onSelect={() => onOptionChange?.(opt)}
          />
        ))}
      </View>
    </View>
  );
};
