import type { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import type { ReviewFilters } from "@/@package/shared/lib/api/reviews.query";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

interface ReviewFilterSheetData {
  currentFilters: ReviewFilters;
}

export default function ReviewFilterSheet({
  data,
  onComplete,
  onClose,
}: LeeModalProps<ReviewFilterSheetData>) {
  const { colors } = useThemeColor();
  const [rating, setRating] = useState<number | undefined>(data.currentFilters?.rating);

  const options = [
    { value: undefined, label: "All ratings" },
    { value: 5, label: "5 stars" },
    { value: 4, label: "4 stars" },
    { value: 3, label: "3 stars" },
    { value: 2, label: "2 stars" },
    { value: 1, label: "1 star" },
  ];

  const handleApply = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onComplete({ ...data.currentFilters, rating });
  };

  const handleSelect = (v: number | undefined) => {
    Haptics.selectionAsync();
    setRating(v);
  };

  return (
    <CustomModalWrapper className="bg-background rounded-t-2xl pb-safe max-h-[85%]">
      <View className="self-center w-10 h-1 rounded-full bg-foreground/20 mb-4" />
      <View className="flex-row items-center justify-between px-5 pt-2 pb-3">
        <ThemeText className="text-lg font-semibold text-foreground">Filter reviews</ThemeText>
        <Pressable onPress={onClose} hitSlop={12} className="min-w-11 min-h-11 items-center justify-center">
          <Feather name="x" size={20} color={colors.foregroundMuted} />
        </Pressable>
      </View>
      <ScrollView className="px-5 pb-6" showsVerticalScrollIndicator={false}>
        <ThemeText className="text-xs font-medium text-foreground-muted uppercase tracking-wider mb-2">
          Rating
        </ThemeText>
        <View className="gap-2 mb-6">
          {options.map((opt) => (
            <Pressable
              key={opt.label}
              onPress={() => handleSelect(opt.value)}
              className="flex-row items-center justify-between py-3 px-4 rounded-xl bg-background-primary">
              <ThemeText className="text-foreground">{opt.label}</ThemeText>
              {rating === opt.value && (
                <Feather name="check" size={20} color={colors.primary} />
              )}
            </Pressable>
          ))}
        </View>
        <Pressable
          onPress={handleApply}
          className="py-4 rounded-xl bg-primary items-center">
          <ThemeText className="text-base font-semibold text-white">Apply filters</ThemeText>
        </Pressable>
      </ScrollView>
    </CustomModalWrapper>
  );
}
