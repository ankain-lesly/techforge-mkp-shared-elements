import type { Delivery } from "@/@package/shared/types/schema";
import { useCallback } from "react";

import ActionReasonModal from "@/@package/shared/components/modal/action-reason-modal";
import DeliveryConfirmationModal from "@/@package/shared/components/modal/delivery/delivery-confirmation-modal";
import {
  DeliverySuccessModal,
  SuccessModalProps,
} from "@/@package/shared/components/modal/delivery/delivery-success-modal";
import IssueReportModal from "@/@package/shared/components/modal/delivery/issue-report-modal";
import PickupConfirmationModal from "@/@package/shared/components/modal/delivery/pickup-confirmation-modal";
import {
  useAcceptDeliveryRequest,
  useCancelDelivery,
  useRejectDeliveryRequest,
  useReopenDelivery,
} from "@/@package/shared/lib/api/delivery.query";
import {
  DeliveryActions,
  DeliveryContextActionsKeys,
  getLocations,
  getUsername,
  openGoogleOrAppleMaps,
} from "@/@package/shared/lib/delivery-utils";
import { useRouter } from "expo-router";
import { useLeeModal } from "../components/modal/core/lee-modal-hook";
import { LToast } from "../lib/toast-config";

export function useDeliveryActions(
  delivery: Delivery,
  filter?: DeliveryContextActionsKeys[],
) {
  const modal = useLeeModal();
  const { pickup, dropoff } = getLocations(delivery);
  const router = useRouter();

  const acceptMutation = useAcceptDeliveryRequest();
  const rejectMutation = useRejectDeliveryRequest();
  const cancelMutation = useCancelDelivery();
  const reopenMutation = useReopenDelivery();

  // Actions

  const handleDeliveryPress = (id: string) => router.push(`/deliveries/${id}`);

  const handleAccept = async () => {
    try {
      await acceptMutation.mutateAsync({ deliveryId: delivery.id });
      LToast.success("Delivery accepted. Proceed to pickup");
    } catch (error: any) {
      LToast.error(error?.message || "Something went wrong");
    }
  };

  const handleReject = async (notes: string) => {
    try {
      await rejectMutation.mutateAsync({ deliveryId: delivery.id, notes });
      LToast.success("Delivery rejected successfully");
    } catch (error: any) {
      LToast.error(error?.message || "Something went wrong");
    }
  };

  const handleNavigateDropoff = () => {
    openGoogleOrAppleMaps(pickup, dropoff);
  };

  // Open Success Modal

  const handleSuccessModal = () => {
    modal.show<SuccessModalProps>({
      component: DeliverySuccessModal,
      presentation: "bottomFullScreen",
      data: {
        earnings: {
          total: delivery.earnings,
          base: delivery.earnings,
          tip: 0,
        },
      },
      onComplete: () => {
        router.push(`/deliveries`);
      },
    });
  };

  // Handle List
  const handleMenuAction = useCallback(
    (key: DeliveryContextActionsKeys) => {
      // Custom Implementation
      // if availble, run the impl
      switch (key) {
        case "view_details":
          handleDeliveryPress(delivery.id);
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
        case "navigate":
          handleNavigateDropoff();
          break;
        case "accept":
          modal.confirm({
            title: "Accept Delivery",
            message: "Are you ready to start this delivery?",
            confirmText: "Accept Delivery",
            onConfirm: async () => {
              handleAccept();
            },
          });
          break;
        case "reject":
          modal.show({
            component: ActionReasonModal,
            data: {
              title: "Reject Delivery",
              description:
                "Please provide a reason for rejecting this delivery request.",
              confirmText: "Reject Delivery",
              confirmVariant: "destructive",
              inputLabel: "Reason for Rejection",
              placeholder: "Why are you rejecting this request?",
              deliveryId: delivery.id,
              orderNumber: delivery.order?.number,
            },
            onComplete: async (reason) => {
              handleReject(reason);
            },
          });
          break;
        case "confirm_pickup":
          modal.show({
            component: PickupConfirmationModal,
            data: {
              deliveryId: delivery.id,
              orderNumber: delivery.order?.number,
            },
            presentation: "bottomFullScreen",
            // onComplete: async () => {

            // }
          });
          break;
        case "confirm_delivery":
          modal.show({
            component: DeliveryConfirmationModal,
            data: {
              deliveryId: delivery.id,
              orderNumber: delivery.order?.number,
              customerName: getUsername(delivery, "customer"),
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
          modal.show({
            component: IssueReportModal,
            data: {
              deliveryId: delivery.id,
              orderNumber: delivery.order?.number,
            },
            presentation: "bottomFullScreen",
          });
          break;
        case "cancel":
          modal.show({
            component: ActionReasonModal,
            data: {
              title: "Cancel Delivery",
              description:
                "Are you sure you want to cancel this delivery? This action cannot be undone.",
              confirmText: "Yes, Cancel",
              confirmVariant: "destructive",
              inputLabel: "Reason for Cancellation",
              placeholder: "Why is this delivery being cancelled?",
              deliveryId: delivery.id,
              orderNumber: delivery.order?.number,
            },
            onComplete: async (reason: string) => {
              try {
                await cancelMutation.mutateAsync({
                  deliveryId: delivery.id,
                  reason,
                });
                LToast.success("Delivery cancelled");
              } catch (error: any) {
                LToast.error(error?.message || "Failed to cancel delivery");
              }
            },
          });
          break;
        case "reopen":
          modal.show({
            component: ActionReasonModal,
            data: {
              title: "Reopen Delivery",
              description: "Restore this delivery to active status?",
              confirmText: "Reopen",
              confirmVariant: "primary",
              inputLabel: "Reason for Reopening",
              placeholder: "Why are you reopening this delivery?",
              deliveryId: delivery.id,
              orderNumber: delivery.order?.number,
            },
            onComplete: async (reason: string) => {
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
    },
    [handleDeliveryPress],
  );

  return { handleMenuAction };
}
