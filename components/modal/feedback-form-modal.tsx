import { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import {
  mapDriverFeedbackPayload,
  useSubmitFeedback,
} from "@/@package/shared/lib/api/feedback.query";
import { Ionicons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import { TouchableOpacity, View } from "react-native";
import { z } from "zod";
import { FormInputSimple } from "../ui/form-input";

const TARGET_OPTIONS = [
  "App Experience",
  "Delivery",
  "Customer",
  "Restaurant",
  "Other",
];

const feedbackSchema = z.object({
  category: z.string().min(1, "Category is required"),
  target: z.string().optional(), // .min(1, "Please select what this is about")
  rating: z.number().max(5).optional(), //.min(1, "Please provide a rating")
  message: z.string().min(10, "Message must be at least 10 characters long"),
});

type FeedbackFormData = z.infer<typeof feedbackSchema>;

export interface FeedbackFormModalProps {
  category: string;
  source?: "customer" | "vendor" | "driver" | "default";
  target?: string;
  targetId?: string;
  deliveryId?: string;
  orderId?: string;
}

export default function FeedbackFormModal({
  data,
  onClose,
  onComplete,
}: LeeModalProps<FeedbackFormModalProps>) {
  const { colors } = useThemeColor();
  const submitFeedback = useSubmitFeedback();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FeedbackFormData>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      category: data.category || "General Suggestion",
      target: "",
      rating: 0,
      message: "",
    },
  });

  const onSubmit = async (formData: FeedbackFormData) => {
    try {
      await submitFeedback.mutateAsync(
        mapDriverFeedbackPayload({
          source: data.source ?? "driver",
          category: formData.category,
          target: formData.target,
          targetId: data.targetId ?? data.deliveryId,
          orderId: data.orderId,
          rating: formData.rating && formData.rating > 0 ? formData.rating : undefined,
          message: formData.message,
        }),
      );
      onComplete?.();
    } catch {
      // Error is handled in the mutation
    }
  };

  return (
    <CustomModalWrapper nudge closeBtn title="Send Feedback">
      <View className="pt-2">
        <ThemeText className="text-foreground-muted mb-4">
          You are submitting feedback for:{" "}
          <ThemeText className="font-bold text-foreground">
            {data.category}
          </ThemeText>
        </ThemeText>

        <View className="mb-6">
          <ThemeText className="text-xs font-bold text-foreground-muted uppercase tracking-wider mb-2 mt-2">
            Target Area
          </ThemeText>
          <Controller
            control={control}
            name="target"
            render={({ field: { onChange, value } }) => (
              <View className="flex-row flex-wrap gap-2 mb-2">
                {TARGET_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    onPress={() => onChange(opt)}
                    className={`px-4 py-2 rounded-full border ${
                      value === opt
                        ? "bg-primary border-primary"
                        : "bg-card border-border"
                    }`}
                  >
                    <ThemeText
                      className={`${
                        value === opt
                          ? "text-white font-bold"
                          : "text-foreground"
                      }`}
                    >
                      {opt}
                    </ThemeText>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          />
          {errors.target && (
            <ThemeText className="text-destructive text-sm font-medium mb-4">
              {errors.target.message}
            </ThemeText>
          )}

          {/* <ThemeText className="text-xs font-bold text-foreground-muted uppercase tracking-wider mb-2 mt-2">
            Rating
          </ThemeText> */}
          <Controller
            control={control}
            name="rating"
            render={({ field: { onChange, value = 0 } }) => (
              <View className="flex-row justify-center gap-2 my-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => onChange(star)}
                    className="p-1"
                  >
                    <Ionicons
                      name={value >= star ? "star" : "star-outline"}
                      size={32}
                      color={value >= star ? "#EAB308" : colors.foregroundMuted}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          />
          {errors.rating && (
            <ThemeText className="text-destructive text-sm font-medium mb-4">
              {errors.rating.message}
            </ThemeText>
          )}

          <Controller
            control={control}
            name="message"
            render={({ field: { onChange, onBlur, value } }) => (
              <FormInputSimple
                label="Leave a message"
                // className="bg-card border border-border rounded-2xl p-4 text-foreground text-base min-h-[120px]"
                placeholder="Please describe your feedback in detail..."
                placeholderTextColor={colors.foregroundMuted}
                multiline
                textAlignVertical="top"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                errorText={errors.message?.message}
              />
            )}
          />
        </View>

        <Button
          onPress={handleSubmit(onSubmit)}
          text="Submit Feedback"
          isLoading={submitFeedback.isPending}
        />
        {submitFeedback.isError && (
          <ThemeText className="text-destructive text-center text-sm mt-2 font-medium">
            {submitFeedback.error?.message}
          </ThemeText>
        )}
      </View>
    </CustomModalWrapper>
  );
}
