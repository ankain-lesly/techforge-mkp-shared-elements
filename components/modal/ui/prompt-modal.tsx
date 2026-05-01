import type { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button, { ButtonProps } from "@/@package/shared/components/ui/button";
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
  placeholder?: string;
  inputLabel?: string;
  confirmVariant?: ButtonProps["variant"];
  showNotes?: boolean;
}

const OTHERS_TEXT = "Other";

export function PromptModal({
  data,
  onComplete,
}: LeeModalProps<PromptModalInput>) {
  const { colors } = useThemeColor();
  const [selectedReason, setSelectedReason] = useState("");
  const [customInput, setCustomInput] = useState("");

  const {
    reasons = [],
    title,
    subTitle,
    confirmText,
    inputLabel,
    placeholder,
    confirmVariant = "primary",
    showNotes,
  } = data;
  const resolvedReasons = [...reasons, OTHERS_TEXT];

  const handleConfirm = () => {
    let finalReason = selectedReason;
    if (selectedReason === OTHERS_TEXT && !showNotes) {
      finalReason = customInput;
    }
    if (finalReason) {
      onComplete({
        reason: finalReason,
        ...(showNotes ? { notes: customInput } : {}),
      });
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
      <View className="mt-4 gap-2 mb-8">
        {reasons?.length > 1 && (
          <View className="pb-6">
            <FilterChipsGroup
              values={selectedReason}
              label="Select a Reason"
              onOptionChange={(o) => handleSelectReason(o.value)}
              options={resolvedReasons.map((o) => ({ value: o, label: o }))}
            />
          </View>
        )}

        {(showNotes || selectedReason === OTHERS_TEXT || !reasons?.length) && (
          <View className="bg-card border border-border rounded-2xl p-4 mb-4 shadow-sm mt-2">
            <ThemeText className="text-[10px] text-foreground-muted font-bold uppercase tracking-widest mb-2">
              {selectedReason === OTHERS_TEXT || !reasons?.length
                ? inputLabel?.replace("(Optional)", "")?.trim() ||
                  "Detailed Reason"
                : inputLabel || "Additional Notes (Optional)"}
            </ThemeText>
            <TextInput
              value={customInput}
              onChangeText={setCustomInput}
              placeholder={placeholder || "Provide more details..."}
              placeholderTextColor={colors.foregroundMuted}
              multiline
              numberOfLines={3}
              className="text-foreground text-sm min-h-20"
              textAlignVertical="top"
              autoFocus={selectedReason === OTHERS_TEXT || !reasons?.length}
            />
          </View>
        )}
      </View>
      <View>
        <Button
          text={confirmText || "Confirm"}
          variant={confirmVariant}
          disabled={
            !selectedReason || (selectedReason === OTHERS_TEXT && !customInput)
          }
          onPress={handleConfirm}
        />
      </View>
    </CustomModalWrapper>
  );
}
