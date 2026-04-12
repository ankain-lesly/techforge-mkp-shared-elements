import type { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import type { SupportTicketFilters } from "../../lib/api/support.query";

interface TicketFilterSheetData {
  currentFilters: SupportTicketFilters;
}

const STATUS_OPTIONS = [
  { value: undefined, label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const PRIORITY_OPTIONS = [
  { value: undefined, label: "All priorities" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

export default function TicketFilterSheet({
  data,
  onComplete,
  onClose,
}: LeeModalProps<TicketFilterSheetData>) {
  const { colors } = useThemeColor();
  const [status, setStatus] = useState<string | undefined>(data.currentFilters?.status);
  const [priority, setPriority] = useState<string | undefined>(data.currentFilters?.priority);

  const handleApply = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onComplete({ ...data.currentFilters, status, priority });
  };

  return (
    <CustomModalWrapper className="bg-background rounded-t-2xl" contentClassName="pb-safe">
      <View className="self-center w-10 h-1 rounded-full bg-foreground/20 mb-4" />
      <View className="flex-row items-center justify-between px-5 pt-2 pb-3">
        <ThemeText className="text-lg font-semibold text-foreground">Filter tickets</ThemeText>
        <Pressable onPress={onClose} hitSlop={12} className="min-w-11 min-h-11 items-center justify-center">
          <Feather name="x" size={20} color={colors.foregroundMuted} />
        </Pressable>
      </View>
      <ScrollView className="px-5 pb-6 max-h-[65vh]" showsVerticalScrollIndicator={false} contentContainerClassName="">
        <ThemeText className="text-xs font-medium text-foreground-muted uppercase tracking-wider mb-2">Status</ThemeText>
        <View className="gap-2 mb-4">
          {STATUS_OPTIONS.map((opt) => (
            <Pressable
              key={opt.label}
              onPress={() => { Haptics.selectionAsync(); setStatus(opt.value); }}
              className="flex-row items-center justify-between py-3 px-4 rounded-xl bg-background-primary">
              <ThemeText className="text-foreground">{opt.label}</ThemeText>
              {status === opt.value && <Feather name="check" size={20} color={colors.primary} />}
            </Pressable>
          ))}
        </View>
        <ThemeText className="text-xs font-medium text-foreground-muted uppercase tracking-wider mb-2">Priority</ThemeText>
        <View className="gap-2 mb-6">
          {PRIORITY_OPTIONS.map((opt) => (
            <Pressable
              key={opt.label}
              onPress={() => { Haptics.selectionAsync(); setPriority(opt.value); }}
              className="flex-row items-center justify-between py-3 px-4 rounded-xl bg-background-primary">
              <ThemeText className="text-foreground">{opt.label}</ThemeText>
              {priority === opt.value && <Feather name="check" size={20} color={colors.primary} />}
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View>
        <Pressable onPress={handleApply} className="py-4 rounded-xl bg-primary items-center">
          <ThemeText className="text-base font-semibold text-white">Apply filters</ThemeText>
        </Pressable>
      </View>
    </CustomModalWrapper>
  );
}
