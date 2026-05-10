import type { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button, { ButtonProps } from "@/@package/shared/components/ui/button";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { LToast } from "@/@package/shared/lib/toast-config";
import { cn } from "@/@package/shared/lib/utils";
import React, { useState } from "react";
import { TextInput, TouchableOpacity, View } from "react-native";
import { CustomModalWrapper } from "../../ui/custom-modal-ui";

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
    if (showNotes && !customInput.trim())
      return LToast.error("Please provide more details");

    // Validation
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

  return (
    <CustomModalWrapper title={title} subTitle={subTitle} nudge closeBtn>
      <View className="mt-4 gap-2 mb-8">
        {/* {reasons?.length > 1 && (
          <View className="pb-6">
            <FilterChipsGroup
              values={selectedReason}
              label="Select a Reason"
              onOptionChange={(o) => handleSelectReason(o.value)}
              options={resolvedReasons.map((o) => ({ value: o, label: o }))}
            />
          </View>
        )} */}
        <View className="mb-6">
          <ThemeText className="text-base font-bold mb-2">
            Select a reason
          </ThemeText>
          <View className="flex-row flex-wrap gap-2">
            {resolvedReasons.map((reason) => (
              <TouchableOpacity
                key={reason}
                onPress={() => setSelectedReason(reason)}
                className={cn(
                  "px-4 py-2.5 rounded-full border",
                  selectedReason === reason
                    ? "bg-primary/10 border-primary"
                    : "bg-background-primary border-border",
                )}>
                <ThemeText
                  className={cn(
                    "text-sm font-medium",
                    selectedReason === reason
                      ? "text-primary"
                      : "text-foreground-muted",
                  )}>
                  {reason}
                </ThemeText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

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
