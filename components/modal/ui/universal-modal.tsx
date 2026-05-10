import Button, { ButtonProps } from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { cn } from "@/@package/shared/lib/utils";
import { CustomModalProps } from "@/@package/shared/types/modal";
import { Feather, Ionicons } from "@expo/vector-icons";
import { ReactNode, useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

export interface ModalAction {
  label: string;
  onPress: () => void;
  className?: string;
  textClassName?: string;
  variant?: ButtonProps["variant"];
}

export interface UniversalModalProps extends Omit<
  CustomModalProps,
  "children"
> {
  title?: string | React.ReactNode;
  message?: string | React.ReactNode;
  icon?: keyof typeof Ionicons.glyphMap;
  header?: ReactNode;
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
  autoClose,
  autoCloseTime = 3000,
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
    variant: ModalAction["variant"] = "primary",
  ) => {
    switch (variant) {
      case "destructive":
        return {
          className: "rounded-full active:bg-destructive/20",
          textClassName: "text-destructive",
        };

      case "secondary":
        return {
          className: "rounded-full active:bg-foreground-primary/5",
          textClassName: "text-foreground-primary",
        };
      case "theme":
      // return {
      //   className:
      //     "rounded-full active:bg-success/20",
      //   textClassName: "text-success",
      // };
      case "primary":
      default:
        return {
          className: "rounded-full active:bg-primary/20",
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
    <CustomModalWrapper
      className={`p-2 rounded-3xl w-full ${className}`}
      contentClassName={contentClassName}>
      {type === "success" && <SuccessHeader />}

      {header}

      {icon && (
        <View
          className={cn(
            `w-16 h-16 rounded-full items-center justify-center mb-4`,
            iconContainerClassName,
            type === "success" && "text-center self-center mx-auto",
          )}>
          <Ionicons name={icon} size={28} className={iconClassName} />
        </View>
      )}

      {title != null &&
        (typeof title === "string" || typeof title === "number" ? (
          <Text
            className={cn(
              "text-lg font-semibold text-foreground mb-2",
              type === "success" && "text-center",
            )}>
            {title}
          </Text>
        ) : (
          <View className="w-full mb-2">{title}</View>
        ))}
      {message != null &&
        (typeof message === "string" || typeof message === "number" ? (
          <Text
            className={cn(
              "text-foreground-primary text-base leading-5",
              type === "success" && "text-center px-4",
            )}>
            {message}
          </Text>
        ) : (
          <View className="w-full mb-2">{message}</View>
        ))}

      {!!actions.length && (
        <View
          className={cn(
            "flex-row justify-end gap-4 flex-wrap mt-6",
            type === "success" && "justify-center",
          )}>
          {actions.map((action, index) => {
            const variantStyles = getActionVariantStyles(action.variant);
            return (
              <Button
                key={index}
                className={cn(
                  "bg-transparent",
                  action.className || variantStyles.className,
                )}
                textClassName={cn(
                  "text-base text-bold text-primary",
                  action.textClassName || variantStyles.textClassName,
                )}
                // variant={action.variant || "ghost"}
                size={type === "success" ? "lg" : "sm"}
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

const SuccessHeader = () => {
  // Animations
  const checkScale = useSharedValue(0);
  const ringScale = useSharedValue(0.8);
  const ringOpacity = useSharedValue(0);

  useEffect(() => {
    // Animate checkmark
    checkScale.value = withSpring(1, { damping: 12, stiffness: 100 });

    // Animate ring pulse
    ringOpacity.value = withTiming(0.3, { duration: 300 });
    ringScale.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 1000 }),
        withTiming(0.8, { duration: 1000 }),
      ),
      -1,
      true,
    );
  }, [checkScale, ringScale, ringOpacity]);

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const ringAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  return (
    <View className="relative items-center justify-center mb-8">
      {/* Pulsing Ring */}
      <Animated.View
        style={[ringAnimatedStyle]}
        className="absolute w-32 h-32 rounded-full bg-success/20"
      />
      <Animated.View
        style={[ringAnimatedStyle, { opacity: 0.15 }]}
        className="absolute w-40 h-40 rounded-full bg-success/10"
      />

      {/* Check Circle */}
      <Animated.View
        style={checkAnimatedStyle}
        className="w-24 h-24 rounded-full bg-success items-center justify-center">
        <Feather name="check" size={48} color="#fff" />
      </Animated.View>
    </View>
  );
};
