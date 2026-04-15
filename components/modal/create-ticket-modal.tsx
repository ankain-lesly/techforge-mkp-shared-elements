import type { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { FormInputSimple } from "@/@package/shared/components/ui/form-input";
import {
  CreateTicketInput,
  PRIORITY_LEVELS,
  useCreateTicket,
  VENDOR_TICKET_CATEGORIES
} from "@/@package/shared/lib/api/support.query";
import { LToast } from "@/@package/shared/lib/toast-config";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { FormSelectOption } from "../ui/form-select";
import { FilterChipsGroup, FilterOptionsGroup } from "./filter-modal-wrapper-modal";


interface DataProps {
  orderId?: string;
  vendorId?: string;
  orderNumber?: string;
  ticketCategries?: FormSelectOption[]
}

export default function CreateTicketModal({
  data,
  onComplete,
}: LeeModalProps<DataProps>) {
  const { orderId, vendorId, ticketCategries = [] } = data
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
      orderId,
      vendorId,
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
    <CustomModalWrapper title="New ticket" closeBtn nudge contentClassName="pb-safe">
      <ScrollView className="pb-24 max-h-[60vh]" showsVerticalScrollIndicator={false}>
        <View className="gap-4">
          <FilterChipsGroup
            label="Category"
            maxVisible={3}
            values={category}
            options={[...VENDOR_TICKET_CATEGORIES, ...ticketCategries]}
            onOptionChange={o => setCategory(o.value)}
          />
          <FilterOptionsGroup
            values={priority}
            label="Priority"
            options={PRIORITY_LEVELS}
            onOptionChange={o => setPriority(o.value)}
          />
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
        </View>
      </ScrollView>
      <CustomModalWrapper.Footer>
        <Button
          text="Create ticket"
          onPress={handleSubmit}
          disabled={!subject.trim() || !message.trim() || submitting}
        />
      </CustomModalWrapper.Footer>
    </CustomModalWrapper>
  );
}
