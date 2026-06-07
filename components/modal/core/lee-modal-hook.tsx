import UniversalModal, {
  ModalAction,
  UniversalModalProps,
} from "@/@package/shared/components/modal/ui/universal-modal";
import { cn } from "@/@package/shared/lib/utils";
import { useModalProvider } from "@/@package/shared/providers/modal-provider";
import { CustomModalProps } from "@/@package/shared/types/modal";
import React, { useCallback } from "react";
import { ButtonVariants } from "../../ui/button";
import { CustomModal } from "../../ui/custom-modal";
import GlobalLoadingModal from "../ui/global-loading-modal";
import { PromptModal, PromptModalInput } from "../ui/prompt-modal";

/**
 * Enhanced Modal Options with DX-friendly callback functions
 *
 * PRIMARY FALLBACKS (Simple DX):
 * - onConfirm: For confirm modals - replaces the need for custom actions
 * - onSuccess: For success modals - handles the primary success action
 * - onError: For error modals - handles retry functionality
 *
 * USAGE EXAMPLES:
 *
 * Simple Confirm:
 * globalModal.confirm({
 *   title: "Delete Item",
 *   message: "Are you sure?",
 *   onConfirm: () => deleteItem() // Auto-generates Cancel/Confirm buttons
 * });
 *
 * Simple Success:
 * globalModal.success({
 *   title: "Success!",
 *   message: "Item saved successfully",
 *   onSuccess: () => router.push('/home') // Auto-generates Continue button
 * });
 *
 * Simple Error:
 * globalModal.error({
 *   title: "Error",
 *   message: "Failed to save",
 *   onError: () => saveItem() // Auto-generates Try Again button
 * });
 *
 * Custom Actions (Advanced):
 * globalModal.confirm({
 *   title: "Custom Modal",
 *   actions: [
 *     { label: "Custom 1", onPress: () => {}, variant: "secondary" },
 *     { label: "Custom 2", onPress: () => {}, variant: "primary" }
 *   ]
 * });
 */
interface ModalOptions extends Omit<
  UniversalModalProps,
  "visible" | "onClose_" | "type" | "actions"
> {
  actions?: ModalAction[];
  priority?: number;
  onSuccess?: (result?: any) => void;
  onError?: (error?: any) => void;
  onConfirm?: () => void; // Primary fallback for confirm modal
  // successMessage?: string;
  // errorMessage?: string;
}

interface ConfirmModalExtraProps {
  confirmVariant?: ButtonVariants;
  confirmText?: string;
  cancelText?: string;
}
interface SuccessModalExtraProps {
  continueText?: string;
}
interface ErrorModalExtraProps {
  tryAgainText?: string;
}
export interface LeeModalProps<T = any> extends Omit<
  CustomModalProps,
  "children"
> {
  data: T;
  onComplete: (...result: any[]) => void;
  modalId?: string;
  onClose: () => void;
}

type ShowModalBase<T = any> = Omit<
  LeeModalProps<T>,
  "modalId" | "onClose" | "onComplete" | "data"
>;

interface ShowModalOptions<T = any> extends ShowModalBase<T> {
  component: React.ComponentType<any>;
  priority?: number;
  onUpdate?: (...result: any[]) => void; // Callback when modal updates
  onComplete?: (...result: any[]) => void;
  onClose?: () => void;
  data?: T;
}

interface PromptModalOptions<T = any> extends ShowModalBase<T> {
  onUpdate?: (...result: any[]) => void; // Callback when modal updates
  priority?: number;
  onComplete?: (...result: any[]) => void;
  onClose?: () => void;
  data?: T;
}

export interface UseGlobalModalReturn {
  // Core modal methods
  alert: (
    options: Omit<ModalOptions, "onError" | "onConfirm" | "onSuccess">,
  ) => void;
  confirm: (
    options: Omit<
      ModalOptions & ConfirmModalExtraProps,
      "onError" | "onSuccess"
    >,
  ) => void;
  success: (
    options: Omit<
      ModalOptions & SuccessModalExtraProps,
      "onError" | "onConfirm"
    >,
  ) => void;
  error: (
    options: Omit<
      ModalOptions & ErrorModalExtraProps,
      "onSuccess" | "onConfirm"
    >,
  ) => void;
  show: <T = any>(
    options: Omit<ShowModalOptions<T>, "onError" | "onConfirm" | "onSuccess">,
  ) => string;
  prompt: (
    options: Omit<
      PromptModalOptions<PromptModalInput>,
      "onError" | "onConfirm" | "onSuccess" | "component"
    >,
  ) => string;
  loading: (
    options?: Omit<ModalOptions, "onError" | "onConfirm" | "onSuccess">,
  ) => void;
  hide: (id?: string) => void;
  // hideLoading: (id?: string) => void;
  hideAll: () => void;
}

// Global Modal
export type LeeGlobalModal = UseGlobalModalReturn;

export const useLeeModal = (): UseGlobalModalReturn => {
  const { showModal, hideModal, hideAllModals } = useModalProvider();

  // Helper function to generate unique modal IDs
  const generateModalId = useCallback(
    (type: string) =>
      `${type}-modal-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    [],
  );

  // Helper function to create default actions based on modal type
  const createDefaultActions = useCallback(
    <
      T extends ConfirmModalExtraProps &
        SuccessModalExtraProps &
        ErrorModalExtraProps,
    >(
      type: "alert" | "confirm" | "success" | "error",
      options: ModalOptions & T,
      modalId: string,
    ): ModalAction[] => {
      const defaultActions: Record<string, ModalAction[]> = {
        alert: options.actions || [
          {
            label: "OK",
            onPress: () => {
              options.onClose?.();
              hideModal(modalId);
            },
            variant: "primary",
          },
        ],
        confirm: options.actions || [
          {
            label: options.cancelText || "Cancel",
            onPress: () => {
              options.onClose?.();
              hideModal(modalId);
            },
            variant: "secondary",
          },
          {
            label: options.confirmText || "Confirm",
            onPress: () => {
              // Use onConfirm as primary fallback, then onSuccess
              options.onConfirm?.();
              hideModal(modalId);
            },
            variant: options.confirmVariant || "primary",
          },
        ],
        success: options.actions || [
          {
            label: options.continueText || "Continue",
            onPress: () => {
              // Use onSuccess as primary fallback for success modal
              options.onSuccess?.();
              hideModal(modalId);
            },
            variant: "primary",
          },
        ],
        error: options.actions || [
          {
            label: options.tryAgainText || "OK",
            onPress: () => {
              try {
                // Use onError as primary fallback, then onError
                options.onError?.();
              } catch (error) {
                console.error("useGlobalModal: Error in callback:", error);
              }
              hideModal(modalId);
            },
            variant: options.onError ? "destructive" : "primary",
          },
        ],
      };

      return defaultActions[type] || [];
    },
    [hideModal],
  );

  const alert = useCallback(
    (options: ModalOptions) => {
      // Production validation
      if (!options.message) return;

      const modalId = generateModalId("alert");
      const actions = createDefaultActions("alert", options, modalId);

      showModal(
        modalId,
        CustomModal,
        UniversalModal,
        {
          ...options,
          actions,
          className: cn(options.className, `max-w-sm_ mx-auto`),
          type: "alert",
          visible: true,
          onClose: () => hideModal(modalId),
        },
        options.priority || 1500,
      );
    },
    [showModal, hideModal, createDefaultActions, generateModalId],
  );

  const confirm = useCallback(
    (options: ModalOptions & ConfirmModalExtraProps) => {
      // Production validation
      // if (!options.message) return;

      const modalId = generateModalId("confirm");
      const actions = createDefaultActions<ConfirmModalExtraProps>(
        "confirm",
        options,
        modalId,
      );

      // log({})
      showModal(
        modalId,
        CustomModal,
        UniversalModal,
        {
          ...options,
          actions,
          className: cn(options.className, `max-w-sm_ mx-auto`),
          type: "confirm",
          visible: true,
          // onClose: () => {
          //   hideModal(modalId);
          //   options.onClose?.();
          // },
        },
        options.priority || 1500,
      );
    },
    [showModal, createDefaultActions, generateModalId],
  );

  const success = useCallback(
    (options: ModalOptions & SuccessModalExtraProps) => {
      // Production validation
      if (!options.message) return;

      const modalId = generateModalId("success");
      const actions = createDefaultActions("success", options, modalId);

      showModal(
        modalId,
        CustomModal,
        UniversalModal,
        {
          ...options,
          actions,
          className: cn(options.className, `max-w-sm_ mx-auto`),
          type: "success",
          autoClose: options.autoClose, // Default to true
          autoCloseTime: options.autoCloseTime || 3000,
          visible: true,
          onClose: () => {
            hideModal(modalId);
            options.onSuccess?.();
          },
        },
        options.priority || 1000,
      );
    },
    [showModal, hideModal, createDefaultActions, generateModalId],
  );

  const error = useCallback(
    (options: ModalOptions & ErrorModalExtraProps) => {
      // Production validation
      if (!options.message) return;

      const modalId = generateModalId("error");
      const actions = createDefaultActions("error", options, modalId);

      showModal(
        modalId,
        CustomModal,
        UniversalModal,
        {
          ...options,
          actions,
          className: cn(options.className, `max-w-sm_ mx-auto`),
          type: "error",
          visible: true,
          onClose: () => hideModal(modalId),
        },
        options.priority || 2000, // Higher priority for errors
      );
    },
    [showModal, hideModal, createDefaultActions, generateModalId],
  );

  const show = useCallback(
    (options: ShowModalOptions) => {
      // Production validation
      if (!options.component) return "";

      const {
        component,
        priority,
        presentation,
        onComplete,
        onUpdate,
        ...rest
      } = options;
      const modalId = generateModalId("custom");

      const baseProps =
        presentation === "bottomFullScreen"
          ? {
              position: "bottom" as const,
              animationType: "slide" as const,
              bottomInsets: false,
              className: cn("px-0 w-full", rest.className),
            }
          : {};

      showModal(
        modalId,
        CustomModal,
        component,
        {
          ...rest,
          ...baseProps,
          onComplete: onUpdate || onComplete,
          onClose: () => hideModal(modalId),
          visible: true,
        },
        options.priority || 1000,
      );
      return modalId;
    },
    [generateModalId, showModal, hideModal],
  );

  const prompt = useCallback(
    (options: PromptModalOptions) => {
      // Production validation

      const {
        onUpdate,
        presentation = "bottomFullScreen",
        onComplete,
        ...rest
      } = options;
      const modalId = generateModalId("custom");

      const baseProps =
        presentation === "bottomFullScreen"
          ? {
              position: "bottom" as const,
              animationType: "slide" as const,
              bottomInsets: false,
              className: cn("px-0 w-full", rest.className),
            }
          : {};

      showModal(
        modalId,
        CustomModal,
        PromptModal,
        {
          ...rest,
          ...baseProps,
          onComplete: onUpdate || onComplete,
          onClose: () => hideModal(modalId),
          visible: true,
        },
        options.priority || 1000,
      );
      return modalId;
    },
    [generateModalId, showModal, hideModal],
  );

  const loading = useCallback(
    (options?: ModalOptions) => {
      // Production validation
      // if (!options?.message) return;

      const modalId = generateModalId("loading");

      showModal(
        modalId,
        CustomModal,
        GlobalLoadingModal,
        {
          ...options,
          icon: "hourglass",
          iconColor: "#6B7280",
          iconContainerClassName: "bg-gray-100",
          type: "loading",
          visible: true,
          preventDismiss: true,
          // onClose: () => { }, // Prevent closing loading modal
          onClose: () => hideModal(modalId),
        },
        2500, // Highest priority for loading
      );
    },
    [generateModalId, showModal, hideModal],
  );

  const hide = useCallback(
    (id?: string) => {
      hideModal(id);
    },
    [hideModal],
  );

  const hideAll = useCallback(() => {
    hideAllModals();
  }, [hideAllModals]);

  return {
    confirm,
    prompt,
    alert,
    success,
    error,
    show,
    loading,
    hide,
    hideAll,
  };
};
