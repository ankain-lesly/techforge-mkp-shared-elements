import type { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { FormInputSimple } from "@/@package/shared/components/ui/form-input";
import {
  CreateTicketInput,
  PRIORITY_LEVELS,
  useCreateTicket,
  VENDOR_TICKET_CATEGORIES,
} from "@/@package/shared/lib/api/support.query";
import { LToast } from "@/@package/shared/lib/toast-config";
import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { FormSelectOption } from "../ui/form-select";
import { ThemeText } from "../ui/theme-text";
import { FilterChipsGroup } from "./filter-modal-wrapper-modal";

export interface CreateTicketModalDateProps {
  orderId?: string;
  vendorId?: string;
  orderNumber?: string;
  categories?: FormSelectOption[];
}

export default function CreateTicketModal({
  data = {},
  onComplete,
}: LeeModalProps<CreateTicketModalDateProps>) {
  const { vendorId, orderId, categories = [] } = data;

  const createTicket = useCreateTicket();
  const [category, setCategory] = useState(VENDOR_TICKET_CATEGORIES[0].value);
  const [priority, setPriority] = useState("medium");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async () => {
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();
    if (!trimmedSubject || !trimmedMessage) return;

    const payload: CreateTicketInput = {
      category,
      subject: trimmedSubject,
      description: trimmedMessage,
      priority,
      orderId,
      vendorId,
    };

    try {
      await createTicket.mutateAsync(payload);
      LToast.success("We'll get back to you soon.");
      onComplete();
    } catch {
      // LToast.error("Could not create ticket.");
    }
  };

  const submitting = createTicket.isPending;

  return (
    <CustomModalWrapper
      title="New ticket"
      closeBtn
      nudge
      className="h-full"
      contentClassName="justify-between flex-1">
      <ScrollView
        className="pb-24 max-h-screen"
        showsVerticalScrollIndicator={false}>
        <View className="gap-4">
          <FilterChipsGroup
            label="Category"
            values={category}
            options={[...categories, ...VENDOR_TICKET_CATEGORIES]}
            onOptionChange={(o) => setCategory(o.value)}
            maxVisible={15}
          />
          <FilterChipsGroup
            values={priority}
            label="Ticket Priority"
            options={PRIORITY_LEVELS}
            onOptionChange={(o) => setPriority(o.value)}
          />
          <FormInputSimple
            label="Subject"
            placeholder="Brief subject"
            editable={!submitting}
            value={subject}
            onChangeText={setSubject}
          />
          <FormInputSimple
            label="Your issue"
            editable={!submitting}
            multiline
            numberOfLines={4}
            value={message}
            onChangeText={setMessage}
            placeholder="Describe your issue..."
            inputClassName="min-h-[100px]"
            style={{ textAlignVertical: "top" }}
          />
        </View>
      </ScrollView>
      {/* <CustomModalWrapper.Footer> */}
      <Button
        text="Create ticket"
        onPress={handleSubmit}
        disabled={!subject.trim() || !message.trim() || submitting}
        isLoading={createTicket.isPending}
      />
      {createTicket.error && (
        <ThemeText className="text-sm text-destructive font-semibold px-2 text-center">
          {createTicket.error?.message}
        </ThemeText>
      )}
      {/* </CustomModalWrapper.Footer> */}
    </CustomModalWrapper>
  );
}
