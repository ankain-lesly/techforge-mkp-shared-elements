import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomHeader } from "@/@package/shared/components/ui/custom-header";
import { SupportTicketFilters } from "@/@package/shared/lib/api/support.query";
import { useCallback, useState } from "react";
import { View } from "react-native";
import CreateTicketModal from "../../modal/create-ticket-modal";
import SupportTicketList from "./support-ticket-list";

/**
 * Support tickets list — stats, create ticket, list.
 * Status filtering is driven by tapping the stats strip in the list.
 * Purpose: View and open support conversations. Primary: tap ticket → thread.
 */
export default function SupportTicketScreen() {
  const modal = useLeeModal();
  const [filters, setFilters] = useState<SupportTicketFilters>({});

  const handleCreateTicket = useCallback(() => {
    modal.show({
      component: CreateTicketModal,
      presentation: "bottomFullScreen",
    });
  }, [modal]);

  return (
    <View className="flex-1 bg-background">
      <CustomHeader back centerTitle title="My tickets" />

      <SupportTicketList filters={filters} onFiltersChange={setFilters} />

      <Button
        size="sm"
        onPress={handleCreateTicket}
        leftIcon="plus"
        className="size-16 rounded-full absolute bottom-safe right-4"
      />
    </View>
  );
}
