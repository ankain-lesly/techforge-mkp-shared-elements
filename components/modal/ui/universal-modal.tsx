import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { cn } from "@/@package/shared/lib/utils";
import { CustomModalProps } from "@/@package/shared/types/modal";
import { Ionicons } from "@expo/vector-icons";
import { ReactNode, useEffect } from "react";
import { Text, View } from "react-native";

export interface ModalAction {
  label: string;
  onPress: () => void;
  className?: string;
  textClassName?: string;
  variant?: "primary" | "secondary" | "destructive" | "success";
}

export interface UniversalModalProps extends Omit<
  CustomModalProps,
  "children"
> {
  title?: string | React.ReactNode;
  message?: string | React.ReactNode;
  icon?: keyof typeof Ionicons.glyphMap;
  header?: ReactNode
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
  header,
  iconClassName = "text-foreground-primary",
  iconContainerClassName = "bg-background-primary",
  className,
  contentClassName,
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
  useEffect(() => {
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
      case "destructive":
        return {
          className:
            "flex-1_ rounded-full bg-transparent_ bg-destructive active:bg-destructive/20",
          textClassName: "text-white",
        };
      case "success":
        return {
          className:
            "flex-1_ rounded-full bg-transparent_ bg-success active:bg-success/20",
          textClassName: "text-white",
        };
      case "secondary":
        return {
          className:
            "flex-1_ rounded-full bg-transparent_bg-foreground-primary/20 active:bg-foreground-primary/20",
          textClassName: "text-foreground-primary",
        };
      case "primary":
      default:
        return {
          className:
            "flex-1_ rounded-full bg-transparent_bg-primary active:bg-primary/20",
          textClassName: "text-primary",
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
    <CustomModalWrapper className={`p-2 rounded-3xl w-full ${className}`} contentClassName={contentClassName}>

      {header}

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
          <Text className="text-xl font-semibold text-foreground mb-2">{title}</Text>
        ) : (
          <View className="w-full mb-2">{title}</View>
        ))}
      {message != null &&
        (typeof message === "string" || typeof message === "number" ? (
          <Text className="text-foreground-primary text-base leading-5">{message}</Text>
        ) : (
          <View className="w-full mb-2">{message}</View>
        ))}

      {!!actions.length && (
        <View className="flex-row justify-end gap-2 flex-wrap mt-6">
          {actions.map((action, index) => {
            const variantStyles = getActionVariantStyles(action.variant);
            return (
              <Button
                key={index}
                className={cn(
                  "max-w-full flex-1",
                  action.className || variantStyles.className,
                  "bg-card"
                )}
                textClassName={cn(
                  "text-base text-bold",
                  action.textClassName || variantStyles.textClassName,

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
