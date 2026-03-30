import Button from "@/@package/shared/components/ui/button";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { ReactNode, useCallback, useEffect, useState } from "react";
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
import { CustomModalWrapper } from "../ui/custom-modal";
import { ThemeText } from "../ui/theme-text";
import ActionSheetModal from "./action-sheet-modal";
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
    <CustomModalWrapper>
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
        // contentContainerStyle={{ paddingBottom: 80 }}
        // --
      >
        {children}
      </ScrollView>

      <CustomModalWrapper.Footer>
        <Button
          // disabled={!isDirty}
          onPress={handleApply}
          text="000 Apply Filter"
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
  colors,
}: {
  label: string;
  selected?: boolean;
  onSelect: () => void;
  colors?: ThemeColorsMap;
}) => (
  <TouchableOpacity
    onPress={onSelect}
    className={`px-4 py-2 rounded-full border ${selected ? "bg-primary border-primary" : "bg-card border-border"}`}>
    <Text
      className={`text-sm font-semibold ${selected ? "text-white" : "text-foreground"}`}>
      {label}
    </Text>
  </TouchableOpacity>
);

// Internal Sub-component forrating selection
export const StarButton = ({
  rating,
  selected,
  onSelect,
  colors,
}: {
  rating: number;
  selected: boolean;
  onSelect: () => void;
  colors: ThemeColorsMap;
}) => (
  <TouchableOpacity
    onPress={onSelect}
    className={`flex-1 flex-row items-center justify-center h-12 rounded-xl border ${selected ? "bg-primary border-primary" : "bg-card border-border"}`}>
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

// Internal Sub-component for Payment Options
export const OptionSelect = ({
  label,
  selected,
  onSelect,
  colors,
}: {
  label: string;
  selected: boolean;
  onSelect: () => void;
  colors: ThemeColorsMap;
}) => (
  <TouchableOpacity
    onPress={onSelect}
    className="flex-row items-center p-4 rounded-xl bg-card border border-border">
    <View
      className={`w-6 h-6 rounded-full border-2 items-center justify-center ${selected ? "border-primary" : "border-border"}`}>
      {selected && (
        <MaterialIcons name="check" size={16} color={colors.primary} />
      )}
    </View>
    <Text className="flex-1 ml-4 text-base font-medium text-foreground">
      {label}
    </Text>
    {/* Radio button visual */}
    <View
      className={`size-5 rounded-full border-2 items-center justify-center ${selected ? "border-primary" : "border-border"}`}>
      {selected && <View className="size-2.5 rounded-full bg-primary" />}
    </View>
  </TouchableOpacity>
);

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
      onComplete: (actionId: string) => {
        setSelectedOption(options.find((o) => o.value === actionId));
        onSelect(actionId);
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
