import { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button, { ButtonVariants } from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { FormInputSimple } from "@/@package/shared/components/ui/form-input";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import React, { useState } from "react";
import { Text, View } from "react-native";

interface ActionReasonData {
  title: string;
  description: string;
  confirmText: string;
  confirmVariant?: ButtonVariants;
  placeholder?: string;
  inputLabel?: string;
  deliveryId: string;
  orderNumber?: string;
}

export default function ActionReasonModal({
  data,
  onComplete,
  onClose,
}: LeeModalProps<ActionReasonData>) {
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      await onComplete(comment);
    } catch (error) {
      console.error("Action failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <CustomModalWrapper className="bg-card rounded-t-3xl" contentClassName="pb-safe">
      <View className="items-center mb-6">
        <View className="w-12 h-1.5 bg-border rounded-full mb-4" />
        <ThemeText className="text-xl font-bold text-center">{data.title}</ThemeText>
        <Text className="text-foreground-muted text-center mt-1 px-4">
          {data.description}
        </Text>
      </View>

      <View className="px-4">
        <FormInputSimple
          label={data.inputLabel || "Additional Notes (Optional)"}
          inputClassName="min-h-[120px]"
          multiline
          placeholder={data.placeholder || "Provide more details..."}
          value={comment}
          onChangeText={setComment}
          textAlignVertical="top"
        />
      </View>

      <View className="flex-row gap-4 mt-6">
        <Button className="px-8" text="Cancel" variant="outline" onPress={onClose} />
        <Button
          className="flex-1"
          disabled={isSubmitting}
          isLoading={isSubmitting}
          text={data.confirmText}
          variant={data.confirmVariant || "primary"}
          onPress={handleConfirm}
        />
      </View>
    </CustomModalWrapper>
  );
}
