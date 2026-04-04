import type { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { FormInputSimple } from "@/@package/shared/components/ui/form-input";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import {
  CreateTicketInput,
  PRIORITY_LEVELS,
  useCreateTicket,
  VENDOR_TICKET_CATEGORIES
} from "@/@package/shared/lib/api/support.query";
import { LToast } from "@/@package/shared/lib/toast-config";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";


interface DataProps {
  orderId?: string;
  vendorId?: string;
  orderNumber?: string;
}

export default function CreateTicketModal({
  data,
  onComplete,
  onClose,
}: LeeModalProps<DataProps>) {
  const { colors } = useThemeColor();
  const createTicket = useCreateTicket();

  const [category, setCategory] = useState(VENDOR_TICKET_CATEGORIES[0].value);
  const [priority, setPriority] = useState("medium");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");


  const handleSubmit = async () => {
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();
    if (!trimmedSubject || !trimmedMessage) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const payload: CreateTicketInput = {
      category,
      subject: trimmedSubject,
      description: trimmedMessage,
      priority,
      orderId: data?.orderId,
      vendorId: data?.vendorId,
    };

    try {
      await createTicket.mutateAsync(payload);
      LToast.success("We'll get back to you soon.");
      onComplete(payload);
    } catch {
      LToast.error("Could not create ticket.");
    }
  };

  const submitting = createTicket.isPending;

  return (
    <CustomModalWrapper className="bg-background rounded-t-2xl" contentClassName="pb-safe">
      <View className="self-center w-10 h-1 rounded-full bg-foreground/20 mb-4" />
      <View className="flex-row items-center justify-between pt-2 pb-3">
        <ThemeText className="text-lg font-semibold text-foreground">New ticket</ThemeText>
        <Pressable onPress={onClose} hitSlop={12} className="min-w-11 min-h-11 items-center justify-center rounded-full bg-background-primary">
          <Feather name="x" size={20} color={colors.foregroundMuted} />
        </Pressable>
      </View>
      <ScrollView className="pb-6  max-h-[70vh]" showsVerticalScrollIndicator={false}>
        <ThemeText className="text-xs font-medium text-foreground-muted uppercase tracking-wider mb-2">Category</ThemeText>
        <View className="flex-row flex-wrap gap-2 mb-4">
          {VENDOR_TICKET_CATEGORIES.map((c) => (
            <Pressable
              key={c.value}
              onPress={() => { Haptics.selectionAsync(); setCategory(c.value); }}
              className={`px-3 py-2 rounded-xl ${category === c.value ? "bg-primary" : "bg-background-primary"}`}>
              <ThemeText className={category === c.value ? "text-white text-sm font-medium" : "text-foreground text-sm"}>
                {c.label}
              </ThemeText>
            </Pressable>
          ))}
        </View>
        <ThemeText className="text-xs font-medium text-foreground-muted uppercase tracking-wider mb-2">Priority</ThemeText>
        <View className="flex-row flex-wrap gap-2 mb-4">
          {PRIORITY_LEVELS.map((p) => (
            <Pressable
              key={p.value}
              onPress={() => { Haptics.selectionAsync(); setPriority(p.value); }}
              className={`px-3 py-2 rounded-xl ${priority === p.value ? "bg-primary" : "bg-background-primary"}`}>
              <ThemeText className={priority === p.value ? "text-white text-sm font-medium" : "text-foreground text-sm"}>
                {p.label}
              </ThemeText>
            </Pressable>
          ))}
        </View>

        <FormInputSimple
          label="Subject"
          placeholder="Brief subject"
          editable={!submitting}
          value={subject}
          onChangeText={setSubject} />

        <FormInputSimple
          label="Message"
          editable={!submitting}
          multiline
          numberOfLines={4}
          value={message}
          onChangeText={setMessage}
          placeholder="Describe your issue..."
          inputClassName="min-h-[100px]"
          style={{ textAlignVertical: "top" }}
        />
      </ScrollView>
      <View className="flex-row gap-3">
        <Button
          text="Create ticket"
          onPress={handleSubmit}
          disabled={!subject.trim() || !message.trim() || submitting}
          className="flex-1"
        />
      </View>
    </CustomModalWrapper>
  );
}
