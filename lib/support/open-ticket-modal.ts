import { DRIVER_TICKET_CATEGORIES } from "@/@package/shared/lib/api/support.query";
import type { UseGlobalModalReturn } from "../../components/modal/core/lee-modal-hook";
import CreateTicketModal from "../../components/modal/create-ticket-modal";

export type OpenDriverTicketOptions = Partial<
  import("../../components/modal/create-ticket-modal").CreateTicketModalDateProps
>;

export function openSupportTicket(
  modal: UseGlobalModalReturn,
  options: OpenDriverTicketOptions = {},
) {
  modal.show({
    component: CreateTicketModal,
    presentation: "bottomFullScreen",
    data: {
      categories: DRIVER_TICKET_CATEGORIES,
      ...options,
    },
  });
}
