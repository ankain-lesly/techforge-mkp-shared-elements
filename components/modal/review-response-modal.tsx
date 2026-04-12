import type { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import type { Review } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Platform, Pressable, View } from "react-native";
import { FormInputSimple } from "../ui/form-input";

interface ReviewResponseData {
  review: Review;
}

export default function ReviewResponseModal({
  data,
  onComplete,
  onClose,
}: LeeModalProps<ReviewResponseData>) {
  const { colors } = useThemeColor();
  const [response, setResponse] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const trimmed = response.trim();
    if (trimmed) {
      setSubmitting(true);
      onComplete(trimmed);
    }
  };

  return (
    <CustomModalWrapper className="bg-background rounded-t-2xl pb-safe">
      <View className="self-center w-10 h-1 rounded-full bg-foreground/20 mb-4" />
      <View className="flex-row items-center justify-between px-5 pt-2 pb-3">
        <ThemeText className="text-lg font-semibold text-foreground">Respond to review</ThemeText>
        <Pressable onPress={onClose} hitSlop={12} className="min-w-11 min-h-11 items-center justify-center rounded-full bg-background-primary">
          <Feather name="x" size={20} color={colors.foregroundMuted} />
        </Pressable>
      </View>
      <View className="px-5 pb-6">
        <View className="mb-3 p-3 rounded-xl bg-background-primary">
          <ThemeText className="text-xs text-foreground-muted uppercase tracking-wider mb-1">Customer said</ThemeText>
          <ThemeText className="text-foreground text-sm">{data.review.comment || "No comment"}</ThemeText>
        </View>
        <ThemeText className="text-sm font-medium text-foreground mb-2">Your response</ThemeText>
        <FormInputSimple
          label="Your response"
          value={response}
          onChangeText={setResponse}
          placeholder="Write a reply..."
          placeholderTextColor={colors.foregroundMuted}
          multiline
          numberOfLines={4}
          // className="rounded-xl border border-border bg-background px-4 py-3 text-foreground text-base min-h-[100px]"
          style={{ textAlignVertical: "top" }}
          editable={!submitting}
        />
        <View className="flex-row gap-3 mt-4">
          <Button
            text="Cancel"
            variant="outline"
            onPress={onClose}
            className="flex-1 min-h-12"
          />
          <Button
            text="Send"
            onPress={handleSubmit}
            disabled={!response.trim() || submitting}
            className="flex-1 min-h-12"
          />
        </View>
      </View>
    </CustomModalWrapper>
  );
}
