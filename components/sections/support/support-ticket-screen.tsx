import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomHeader } from "@/@package/shared/components/ui/custom-header";
import {
  SupportTicketFilters,
  VENDOR_TICKET_CATEGORIES,
} from "@/@package/shared/lib/api/support.query";
import { useCallback, useState } from "react";
import { View } from "react-native";
import CreateTicketModal from "../../modal/create-ticket-modal";
import type { FormSelectOption } from "../../ui/form-select";
import SupportTicketList from "./support-ticket-list";

export interface SupportTicketScreenProps {
  ticketCategories?: FormSelectOption[];
}

/**
 * Support tickets list — stats, create ticket, list.
 * Status filtering is driven by tapping the stats strip in the list.
 * Purpose: View and open support conversations. Primary: tap ticket → thread.
 */
export default function SupportTicketScreen({
  ticketCategories = VENDOR_TICKET_CATEGORIES,
}: SupportTicketScreenProps = {}) {
  const modal = useLeeModal();
  const [filters, setFilters] = useState<SupportTicketFilters>({});

  const handleCreateTicket = useCallback(() => {
    modal.show({
      component: CreateTicketModal,
      presentation: "bottomFullScreen",
      data: {
        categories: ticketCategories,
      },
    });
  }, [modal, ticketCategories]);

  return (
    <View className="flex-1 bg-background">
      <CustomHeader back centerTitle title="My tickets" />

      <SupportTicketList filters={filters} onFiltersChange={setFilters} />

      <Button
        size="sm"
        onPress={handleCreateTicket}
        leftIcon="plus"
        className="size-16 rounded-full absolute bottom-safe-offset-4 right-4"
      />
    </View>
  );
}
