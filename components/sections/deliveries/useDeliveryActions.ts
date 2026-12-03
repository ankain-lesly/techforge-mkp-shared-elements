import type { Delivery } from "@/@package/shared/types/schema";
import { useCallback } from "react";

import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import DeliveryConfirmationModal from "@/@package/shared/components/modal/delivery/delivery-confirmation-modal";
import {
  DeliverySuccessModal,
  SuccessModalProps,
} from "@/@package/shared/components/modal/delivery/delivery-success-modal";
import PickupConfirmationModal from "@/@package/shared/components/modal/delivery/pickup-confirmation-modal";
import {
  useAcceptDeliveryRequest,
  useCancelDelivery,
  useRejectDeliveryRequest,
  useReopenDelivery,
  useReportDeliveryIssue,
  useStartScheduledDelivery,
} from "@/@package/shared/lib/api/delivery.query";
import {
  DeliveryActions,
  DeliveryContextActionsKeys,
  getLocations,
  getUsername,
  isStatusAtOrAfter,
  openGoogleOrAppleMaps,
} from "@/@package/shared/lib/delivery-utils";
import { LToast } from "@/@package/shared/lib/toast-config";
import {
  calculateDeliverySummary,
  formatDate,
} from "@/@package/shared/lib/utils";
import { useAuth } from "@/@package/shared/stores/auth-store";
import { Href, useRouter } from "expo-router";

function computeNetDeliveryFee(delivery: Delivery): number {
  const fee = Number(delivery.deliveryFee || 0);
  const discount = Number(delivery.discount || 0);
  return Math.max(0, Math.round(fee - discount));
}

interface DeliveryActionRoutes {
  deliveries: Href;
  deliveryNavigation: (id: string) => Href;
}

export interface DeliveryPromptOptions {
  reject: {
    confirmMessage?: string;
    reasons: string[];
  };
  cancel: {
    reasons: string[];
  };
  reopen: {
    reasons: string[];
  };
}

export interface DeliveryActionsProps {
  routes: DeliveryActionRoutes;
  filter?: DeliveryContextActionsKeys[];
  prompts: DeliveryPromptOptions;
}

export function useDeliveryActions(
  delivery: Delivery,
  { routes, filter, prompts }: DeliveryActionsProps,
) {
  const modal = useLeeModal();
  const { pickup, dropoff } = getLocations(delivery);
  const router = useRouter();
  const { user } = useAuth();

  const acceptMutation = useAcceptDeliveryRequest();
  const startScheduledMutation = useStartScheduledDelivery();
  const rejectMutation = useRejectDeliveryRequest();
  const cancelMutation = useCancelDelivery();
  const reopenMutation = useReopenDelivery();
  const reportIssueMutation = useReportDeliveryIssue();

  // Actions
  const handleAccept = async () => {
    try {
      await acceptMutation.mutateAsync({ deliveryId: delivery.id });
      if (delivery.type === "scheduled") {
        LToast.success(
          "Scheduled delivery reserved. We'll notify you when it's time to start.",
        );
        return;
      }
      LToast.success("Delivery accepted. Proceed to pickup");
      router.push(routes.deliveryNavigation(delivery.id) || routes.deliveries);
    } catch (error: any) {
      modal.alert({
        title: "Accept Options",
        message:
          error?.message ||
          "Could not process delivery acceptance at the moment. Try again later",
      });
      // LToast.error(error?.message || "Something went wrong");
    }
  };

  const handleStartScheduled = async () => {
    try {
      await startScheduledMutation.mutateAsync({ deliveryId: delivery.id });
      LToast.success("Starting delivery navigation");
      router.push(routes.deliveryNavigation(delivery.id) || routes.deliveries);
    } catch (error: any) {
      modal.alert({
        title: "Cannot start yet",
        message:
          error?.message ||
          "Scheduled delivery is not ready to start. Try again closer to your start time.",
      });
    }
  };

  const handleReject = async (notes: string) => {
    try {
      modal.loading();
      await rejectMutation.mutateAsync({ deliveryId: delivery.id, notes });
      LToast.success("Delivery rejected successfully");
      router.push(routes.deliveries);
    } catch (error: any) {
      LToast.error(error?.message || "Something went wrong");
    } finally {
      modal.hide();
    }
  };

  const handleNavigatePickup = () => {
    openGoogleOrAppleMaps(pickup);
  };

  const handleNavigateDropoff = () => {
    openGoogleOrAppleMaps(dropoff);
  };

  // Open Success Modal
  const handleSuccessModal = () => {
    const isDeliveryFeeCod = delivery.feePaymentMethod === "cash_on_delivery";
    const driverEarnings = isDeliveryFeeCod
      ? computeNetDeliveryFee(delivery)
      : calculateDeliverySummary(delivery)?.driverEarnings || 0;

    modal.show<SuccessModalProps>({
      component: DeliverySuccessModal,
      presentation: "bottomFullScreen",
      data: {
        earnings: {
          total: driverEarnings,
          base: driverEarnings,
          tip: 0,
        },
        deliveryId: delivery.id,
        orderId: delivery.orderId ?? delivery.order?.id,
        orderNumber: delivery.order?.number,
      },
      onComplete: () => {
        router.replace(routes.deliveries);
      },
    });
  };

  const handleRejectDelivery = () => {
    modal.confirm({
      title: "Reject Delivery",
      message:
        prompts?.reject?.confirmMessage ||
        "This delivery will no longer be available for you, and other drivers will be able to accept this delivery.",
      confirmText: "Continue to Reject",
      confirmVariant: "destructive",
      onConfirm: () => {
        modal.prompt({
          data: {
            title: "Reject Delivery",
            subTitle: "Please select a reason for rejecting this request.",
            confirmText: "Reject Delivery",
            confirmVariant: "destructive",
            inputLabel: "Additional Details",
            placeholder: "Why are you rejecting this request?",
            reasons: prompts?.reject?.reasons,
          },
          onComplete: async ({ reason }) => {
            handleReject(reason);
          },
        });
      },
    });
  };

  // Handle List
  const handleMenuAction = useCallback((key: DeliveryContextActionsKeys) => {
    // Custom Implementation
    // if availble, run the impl
    switch (key) {
      case "find_new_delivery":
        router.push(routes.deliveries);
        break;
      case "call_customer":
        DeliveryActions.handleCall(delivery, "customer");
        break;
      case "call_vendor":
        DeliveryActions.handleCall(delivery, "vendor");
        break;
      case "call_driver":
        DeliveryActions.handleCall(delivery, "driver");
        break;
      case "navigate_pickup":
        handleNavigatePickup();
        break;
      case "navigate_dropoff":
        handleNavigateDropoff();
        break;
      case "accept":
        modal.confirm({
          title: "Accept Delivery",
          message:
            delivery.type === "scheduled"
              ? `Accept and reserve this scheduled delivery slot for delivery at (${formatDate(delivery.deliveryTime)})?`
              : "I am ready to accept and start this delivery on time.",
          confirmText:
            delivery.type === "scheduled"
              ? "Yes, Reserve Slot"
              : "Yes, Start Delivery",
          onConfirm: async () => {
            handleAccept();
          },
        });
        break;
      case "start_delivery":
        handleStartScheduled();
        break;
      case "confirm_pickup":
        modal.show({
          component: PickupConfirmationModal,
          data: {
            deliveryId: delivery.id,
            orderNumber: delivery.order?.number,
            requirePickupCodeValidation:
              delivery.requirePickupCodeValidation ?? false,
          },
          presentation: "bottomFullScreen",
        });
        break;
      case "confirm_delivery":
        modal.show({
          component: DeliveryConfirmationModal,
          data: {
            deliveryId: delivery.id,
            orderNumber: delivery.order?.number,
            customerName: getUsername(delivery, "customer"),
            feePaymentMethod: delivery.feePaymentMethod,
            netDeliveryFee: computeNetDeliveryFee(delivery),
          },
          presentation: "bottomFullScreen",
          onComplete: () => {
            handleSuccessModal();
          },
        });
        break;
      case "view_receipt":
        LToast.info("Receipt feature coming soon");
        break;
      case "report_issue":
        modal.prompt({
          data: {
            title: "Report Delivery Issue",
            subTitle: `Tell us what's wrong with Order #${delivery.order?.number}`,
            confirmText: "Report Issue",
            confirmVariant: "destructive",
            reasons: [
              "Customer unavailable",
              "Incorrect address",
              "Vendor closed",
              "Vehicle breakdown",
              "Item damaged",
              "Security concerns",
              "Delivery Area Unsafe",
              "App Technical Issue",
            ],
            showNotes: true,
            inputLabel: "Additional Notes (Optional)",
            placeholder: "Provide more details about the issue...",
          },
          onComplete: async ({ reason, notes }) => {
            try {
              await reportIssueMutation.mutateAsync({
                deliveryId: delivery.id,
                reason,
                notes,
              });
              LToast.info("Issue reported to support");
            } catch (error: any) {
              LToast.error(error?.message || "Failed to report issue");
            }
          },
        });
        break;
      case "reject":
        handleRejectDelivery();
        break;
      case "cancel":
        if (user?.driver && isStatusAtOrAfter("picked_up", delivery.status))
          return handleRejectDelivery();
        modal.prompt({
          data: {
            title: "Cancel Delivery",
            subTitle: "Are you sure you want to cancel this delivery?",
            confirmText: "Yes, Cancel",
            confirmVariant: "destructive",
            inputLabel: "Additional Details",
            placeholder: "Why is this delivery being cancelled?",
            reasons: prompts?.cancel?.reasons,
          },
          onComplete: async ({ reason }) => {
            try {
              await cancelMutation.mutateAsync({
                deliveryId: delivery.id,
                reason,
              });
              LToast.success("Delivery cancelled");
              router.push(routes.deliveries);
            } catch (error: any) {
              LToast.error(error?.message || "Failed to cancel delivery");
            }
          },
        });
        break;
      case "reopen":
        modal.prompt({
          data: {
            title: "Reopen Delivery",
            subTitle: "Restore this delivery to active status?",
            confirmText: "Reopen",
            confirmVariant: "primary",
            inputLabel: "Additional Details",
            placeholder: "Why are you reopening this delivery?",
            reasons: prompts?.reopen?.reasons,
          },
          onComplete: async ({ reason }) => {
            try {
              await reopenMutation.mutateAsync({
                deliveryId: delivery.id,
                reason,
              });
              LToast.success("Delivery reopened");
            } catch (error: any) {
              LToast.error(error?.message || "Failed to reopen delivery");
            }
          },
        });
        break;
      default:
        // Optionally handle unknown action
        break;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { handleMenuAction };
}
