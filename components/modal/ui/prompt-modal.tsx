import type { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Platform, TextInput, View } from "react-native";
import { CustomModalWrapper } from "../../ui/custom-modal-ui";
import { FilterChipsGroup } from "../filter-modal-wrapper-modal";

export interface PromptModalInput {
  title: string;
  subTitle: string;
  reasons?: string[];
  confirmText?: string;
  // message?: string;
  placeholder?: string;
  // multiline?: boolean;
  // allowCustomInput?: boolean;
}

const OTHERS_TEXT = "Other"

export function PromptModal({
  data, onComplete,
}: LeeModalProps<PromptModalInput>) {
  const { colors } = useThemeColor();
  const [selectedReason, setSelectedReason] = useState("");
  const [customReason, setCustomReason] = useState("");

  const { reasons = [], title, subTitle, confirmText, placeholder } = data
  const resolvedResons = [...reasons, OTHERS_TEXT]

  const handleConfirm = () => {
    const finalReason = selectedReason === OTHERS_TEXT ? customReason : selectedReason;
    if (finalReason) {
      onComplete({ reason: finalReason });
    }
  };

  const handleSelectReason = (reason: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedReason(reason);
  };

  return (
    <CustomModalWrapper title={title} subTitle={subTitle} nudge closeBtn>
      <View className="mt-4 gap-2">
        <View className="pb-6">
          <FilterChipsGroup
            values={selectedReason}
            label="Select a Reason"
            onOptionChange={(o) => handleSelectReason(o.value)}
            options={resolvedResons.map(o => ({ value: o, label: o }))}

          />
        </View>

        {selectedReason === OTHERS_TEXT && (
          <View className="bg-card border border-border rounded-2xl p-4 mb-4 shadow-sm">
            <ThemeText className="text-[10px] text-foreground-muted font-bold uppercase tracking-widest mb-2">Detailed Reason</ThemeText>
            <TextInput
              value={customReason}
              onChangeText={setCustomReason}
              // placeholder="Ex: Refined the creative assets and ready to relaunch..."
              placeholder={placeholder || "Enter details..."}
              placeholderTextColor={colors.foregroundMuted}
              multiline
              numberOfLines={3}
              className="text-foreground text-sm min-h-[80px]"
              textAlignVertical="top"
              autoFocus
            />
          </View>
        )}
      </View>
      <CustomModalWrapper.Footer>
        <Button
          text={confirmText || "Confirm"}
          disabled={!selectedReason || (selectedReason === OTHERS_TEXT && !customReason)}
          onPress={handleConfirm}
        />
      </CustomModalWrapper.Footer>
    </CustomModalWrapper>
  );
}