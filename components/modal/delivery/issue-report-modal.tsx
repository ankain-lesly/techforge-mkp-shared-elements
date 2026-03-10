import { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { FormInputSimple } from "@/@package/shared/components/ui/form-input";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useReportDeliveryIssue } from "@/@package/shared/lib/api/delivery.query";
import { LToast } from "@/@package/shared/lib/toast-config";
import { cn } from "@/@package/shared/lib/utils";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

interface IssueData {
  deliveryId: string;
  orderNumber?: string;
}

const ISSUE_REASONS = [
  "Customer unavailable",
  "Incorrect address",
  "Vendor closed",
  "Vehicle breakdown",
  "Item damaged",
  "Security concerns",
  "Other",
];

export default function IssueReportModal({
  data,
  onComplete,
  onClose,
}: LeeModalProps<IssueData>) {
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const reportIssueMutation = useReportDeliveryIssue()

  const handleConfirm = async () => {
    if (!selectedReason) return;

    setIsSubmitting(true);
    try {
      await reportIssueMutation.mutateAsync({
        deliveryId: data.deliveryId,
        reason: selectedReason,
        notes: notes,
      });
      LToast.info("Issue reported to support");

      onComplete();
    } catch (error: any) {
      LToast.error(error?.message || "Failed to report issue");
    }
  };

  return (
    <CustomModalWrapper className="bg-card rounded-t-3xl" contentClassName="pb-safe">
      <View className="items-center mb-4">
        <View className="w-12 h-1.5 bg-border rounded-full mb-4" />
        <ThemeText className="text-xl font-bold text-center">Report Issue</ThemeText>
        <Text className="text-foreground-muted text-center mt-1">
          Tell us what&apos;s wrong with Order #{data.orderNumber}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="max-h-[80vh] pb-10">
        <View className="mb-6">
          <Text className="text-foreground font-bold mb-3">Select a reason</Text>
          <View className="flex-row flex-wrap gap-2">
            {ISSUE_REASONS.map((reason) => (
              <TouchableOpacity
                key={reason}
                onPress={() => setSelectedReason(reason)}
                className={cn(
                  "px-4 py-2.5 rounded-full border",
                  selectedReason === reason
                    ? "bg-primary/10 border-primary"
                    : "bg-background-primary border-border"
                )}
              >
                <Text className={cn(
                  "text-sm font-medium",
                  selectedReason === reason ? "text-primary" : "text-foreground-muted"
                )}>
                  {reason}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <FormInputSimple
          label="Additional Notes (Optional)"
          inputClassName="min-h-[120px]"
          leftIcon="activity"
          multiline
          placeholder="Provide more details about the issue..."
          value={notes}
          showCharacterCount
          maxLength={200}
          onChangeText={setNotes}
        />
      </ScrollView>

      <View className="flex-row gap-4 mt-4">
        <Button className="px-10" text="Cancel" variant="outline" onPress={onClose} />
        <Button
          className="flex-1"
          disabled={!selectedReason || isSubmitting}
          isLoading={isSubmitting}
          text="Report Issue" variant="destructive" onPress={handleConfirm} />
      </View>
    </CustomModalWrapper>
  );
}
