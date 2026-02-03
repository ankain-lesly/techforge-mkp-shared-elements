import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { cn } from "@/@package/shared/lib/utils";
import { CustomModalProps } from "@/@package/shared/types/modal";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

export interface ModalAction {
  label: string;
  onPress: () => void;
  className?: string;
  textClassName?: string;
  variant?: "primary" | "secondary" | "danger" | "success";
}

export interface UniversalModalProps extends Omit<
  CustomModalProps,
  "children"
> {
  title?: string | React.ReactNode;
  message?: string | React.ReactNode;
  icon?: keyof typeof Ionicons.glyphMap;
  iconClassName?: string;
  iconContainerClassName?: string;
  actions: ModalAction[];
  type?: "alert" | "confirm" | "success" | "error" | "loading";
  autoClose?: boolean;
  autoCloseTime?: number;
}

export default function UniversalModal({
  title,
  message,
  icon,
  iconClassName = "text-dark-soft",
  iconContainerClassName = "bg-light-soft",
  actions,
  type = "confirm",
  visible,
  onClose,
  animationType,
  position,
  autoClose,
  enableBackdropDismiss,
  autoCloseTime = 3000,
  ...props
}: UniversalModalProps) {
  // Handle auto-close for success modals
  React.useEffect(() => {
    if (autoClose && visible && type === "success") {
      const timer = setTimeout(() => {
        onClose?.();
      }, autoCloseTime);

      return () => clearTimeout(timer);
    }
  }, [autoClose, visible, type, autoCloseTime, onClose]);

  const getActionVariantStyles = (
    variant: ModalAction["variant"] = "primary"
  ) => {
    switch (variant) {
      case "danger":
        return {
          className:
            "flex-1 rounded-full bg-transparent_ bg-danger active:bg-danger/20",
          textClassName: "text-white",
        };
      case "success":
        return {
          className:
            "flex-1 rounded-full bg-transparent_ bg-success active:bg-success/20",
          textClassName: "text-white",
        };
      case "secondary":
        return {
          className:
            "flex-1 rounded-full bg-transparent_bg-dark-soft/20 active:bg-dark-soft/20",
          textClassName: "text-dark-soft",
        };
      case "primary":
      default:
        return {
          className:
            "flex-1 rounded-full bg-transparent_ bg-theme active:bg-theme/20",
          textClassName: "text-white",
        };
    }
  };

  return (
    // <CustomModal
    //   visible={visible}
    //   onClose={onClose}
    //   animationType={animationType}
    //   position={position}
    //   enableBackdropDismiss={type !== "loading" || enableBackdropDismiss}
    //   enableHaptics={type !== "loading"}
    //   {...props}>
    <CustomModalWrapper>
      {icon && (
        <View
          className={cn(
            `w-16 h-16 rounded-full items-center justify-center mb-4`,
            iconContainerClassName
          )}>
          <Ionicons name={icon} size={28} className={iconClassName} />
        </View>
      )}

      {title != null &&
        (typeof title === "string" || typeof title === "number" ? (
          <Text className="text-lg font-semibold text-dark mb-2">{title}</Text>
        ) : (
          <View className="w-full mb-2">{title}</View>
        ))}
      {message != null &&
        (typeof message === "string" || typeof message === "number" ? (
          <Text className="text-dark-soft text-base leading-5">{message}</Text>
        ) : (
          <View className="w-full mb-2">{message}</View>
        ))}

      {!!actions.length && (
        <View className="flex-row justify-between gap-2 flex-wrap mt-4">
          {actions.map((action, index) => {
            const variantStyles = getActionVariantStyles(action.variant);
            return (
              <Button
                key={index}
                className={cn(
                  "max-w-full flex-auto",
                  action.className || variantStyles.className
                )}
                textClassName={cn(
                  "text-base",
                  action.textClassName || variantStyles.textClassName
                )}
                size="sm"
                // variant="outline"
                onPress={action.onPress}
                text={action.label}
              />
            );
          })}
        </View>
      )}
    </CustomModalWrapper>
    // </CustomModal>
  );
}
