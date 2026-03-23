import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { useModalProvider } from "@/@package/shared/providers/modal-provider";
import React, { ReactNode, useEffect, useRef } from "react";
import { CustomModal } from "../../ui/custom-modal";

// Shared data structure with useLeeModal hook
interface BaseLeeModalProps {
  visible: boolean;
  title?: string;
  message?: string;
  icon?: keyof typeof import("@expo/vector-icons").Ionicons.glyphMap;
  iconClassName?: string;
  iconContainerClassName?: string;
  priority?: number;
  autoClose?: boolean;
  autoCloseTime?: number;
}

interface LeeAlertModalProps extends BaseLeeModalProps {
  onOk?: () => void;
}

interface LeeConfirmModalProps extends BaseLeeModalProps {
  onConfirm?: () => void;
}

interface LeeSuccessModalProps extends BaseLeeModalProps {
  onSuccess?: (result?: any) => void;
}

interface LeeErrorModalProps extends BaseLeeModalProps {
  onError?: (error?: any) => void;
}

// Custom Modal Props for generic component handling
interface LeeCustomModalProps {
  visible: boolean;
  children: ReactNode;
  priority?: number;
  onClose?: () => void;
}

// LeeAlert Modal Component
export const LeeAlertModal: React.FC<LeeAlertModalProps> = ({
  visible,
  title,
  message,
  icon,
  iconClassName,
  iconContainerClassName,
  priority = 1500,
  onOk,
}) => {
  const { alert } = useLeeModal();
  const hasShownRef = useRef(false);

  useEffect(() => {
    if (visible && !hasShownRef.current) {
      hasShownRef.current = true;

      alert({
        title,
        message,
        icon,
        iconClassName,
        iconContainerClassName,
        priority,
      });
    }
  }, [
    visible,
    title,
    message,
    icon,
    iconClassName,
    iconContainerClassName,
    priority,
    alert,
  ]);

  // Reset the shown state when visible becomes false
  useEffect(() => {
    if (!visible) {
      // Use a small delay to ensure the modal has fully closed
      const timeoutId = setTimeout(() => {
        hasShownRef.current = false;
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [visible]);

  return null;
};

// LeeConfirm Modal Component
export const LeeConfirmModal: React.FC<LeeConfirmModalProps> = ({
  visible,
  title,
  message,
  icon,
  iconClassName,
  iconContainerClassName,
  priority = 1500,
  onConfirm,
}) => {
  const { confirm } = useLeeModal();
  const hasShownRef = useRef(false);

  useEffect(() => {
    if (visible && !hasShownRef.current) {
      hasShownRef.current = true;
      confirm({
        title,
        message,
        icon,
        iconClassName,
        iconContainerClassName,
        priority,
        onConfirm,
      });
    }
  }, [
    visible,
    title,
    message,
    icon,
    iconClassName,
    iconContainerClassName,
    priority,
    onConfirm,
    confirm,
  ]);

  // Reset the shown state when visible becomes false
  useEffect(() => {
    if (!visible) {
      // Use a small delay to ensure the modal has fully closed
      const timeoutId = setTimeout(() => {
        hasShownRef.current = false;
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [visible]);

  return null;
};

// LeeSuccess Modal Component
export const LeeSuccessModal: React.FC<LeeSuccessModalProps> = ({
  visible,
  title,
  message,
  icon,
  iconClassName,
  iconContainerClassName,
  priority = 1000,
  autoClose = true,
  autoCloseTime = 3000,
  onSuccess,
}) => {
  const { success } = useLeeModal();
  const hasShownRef = useRef(false);

  useEffect(() => {
    if (visible && !hasShownRef.current) {
      hasShownRef.current = true;
      success({
        title,
        message,
        icon,
        iconClassName,
        iconContainerClassName,
        priority,
        autoClose,
        autoCloseTime,
        onSuccess,
      });
    }
  }, [
    visible,
    title,
    message,
    icon,
    iconClassName,
    iconContainerClassName,
    priority,
    autoClose,
    autoCloseTime,
    onSuccess,
    success,
  ]);

  // Reset the shown state when visible becomes false
  useEffect(() => {
    if (!visible) {
      // Use a small delay to ensure the modal has fully closed
      const timeoutId = setTimeout(() => {
        hasShownRef.current = false;
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [visible]);

  return null;
};

// LeeError Modal Component
export const LeeErrorModal: React.FC<LeeErrorModalProps> = ({
  visible,
  title,
  message,
  icon,
  iconClassName,
  iconContainerClassName,
  priority = 2000,
  onError,
}) => {
  const { error } = useLeeModal();
  const hasShownRef = useRef(false);

  useEffect(() => {
    if (visible && !hasShownRef.current) {
      hasShownRef.current = true;
      error({
        title,
        message,
        icon,
        iconClassName,
        iconContainerClassName,
        priority,
        onError,
      });
    }
  }, [
    visible,
    title,
    message,
    icon,
    iconClassName,
    iconContainerClassName,
    priority,
    onError,
    error,
  ]);

  // Reset the shown state when visible becomes false
  useEffect(() => {
    if (!visible) {
      // Use a small delay to ensure the modal has fully closed
      const timeoutId = setTimeout(() => {
        hasShownRef.current = false;
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [visible]);

  return null;
};

// LeeLoading Modal Component
export const LeeLoadingModal: React.FC<BaseLeeModalProps> = ({
  visible,
  title,
  message,
  priority = 2500,
}) => {
  const { loading } = useLeeModal();
  const hasShownRef = useRef(false);

  useEffect(() => {
    if (visible && !hasShownRef.current) {
      hasShownRef.current = true;
      loading({
        title,
        message,
      });
    }
  }, [visible, title, message, loading]);

  // Reset the shown state when visible becomes false
  useEffect(() => {
    if (!visible) {
      // Use a small delay to ensure the modal has fully closed
      const timeoutId = setTimeout(() => {
        hasShownRef.current = false;
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [visible]);

  return null;
};

// LeeCustomModal Component - for generic custom components
export const LeeCustomModal: React.FC<LeeCustomModalProps> = ({
  visible,
  children,
  priority = 1000,
  onClose,
}) => {
  const { showModal, hideModal } = useModalProvider();
  const modalIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (visible && !modalIdRef.current) {
      // Generate unique ID for this modal instance
      const modalId = `custom-modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      modalIdRef.current = modalId;

      // Create a wrapper component that renders the children
      const CustomModalWrapper = () => <>{children}</>;

      showModal(
        modalId,
        CustomModal,
        CustomModalWrapper,
        {
          visible: true,
          onClose: () => {
            onClose?.();
          },
        },
        priority
      );
    } else if (!visible && modalIdRef.current) {
      hideModal(modalIdRef.current);
      modalIdRef.current = null;
    }

    // Cleanup function to hide modal when component unmounts
    return () => {
      if (modalIdRef.current) {
        hideModal(modalIdRef.current);
        modalIdRef.current = null;
      }
    };
  }, [visible, children, priority, onClose, showModal, hideModal]);

  return null;
};

// LeeModal Namespace
export const LeeModal = {
  Alert: LeeAlertModal,
  Confirm: LeeConfirmModal,
  Success: LeeSuccessModal,
  Error: LeeErrorModal,
  Loading: LeeLoadingModal,
  Modal: LeeCustomModal,
};

// Only export the namespace - individual components are internal
