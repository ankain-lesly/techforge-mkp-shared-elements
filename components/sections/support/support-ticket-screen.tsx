import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomHeader } from "@/@package/shared/components/ui/custom-header";
import { SupportTicketFilters } from "@/@package/shared/lib/api/support.query";
import { useCallback, useState } from "react";
import { View } from "react-native";
import CreateTicketModal from "../../modal/create-ticket-modal";
import TicketFilterSheet from "../../modal/ticket-filter-sheet";
import SupportTicketList from "./support-ticket-list";

/**
 * Support tickets list — stats, filter, create ticket, list.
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

  const handleFilterPress = useCallback(() => {
    modal.show({
      component: TicketFilterSheet,
      presentation: "bottomFullScreen",
      data: { currentFilters: filters },
      onComplete: (newFilters: SupportTicketFilters) => setFilters(newFilters),
    });
  }, [modal, filters]);

  return (
    <View className="flex-1 bg-background">
      <CustomHeader
        back
        title="Support"
        showDrawerButton={false}
        contentRight={
          <Button
            text="Filter"
            variant="ghost"
            size="sm"
            onPress={handleFilterPress}
            leftIcon="filter"
            className="min-h-9"
          />
        }
      />

      {/* List */}
      <SupportTicketList filters={filters} />

      <Button
        size="sm"
        onPress={handleCreateTicket}
        leftIcon="plus"
        className="size-16 rounded-full absolute bottom-safe right-4"
      />
    </View>
  );
}
