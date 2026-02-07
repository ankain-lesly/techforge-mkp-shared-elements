import { cn } from "@/@package/shared/lib/utils";
import { CustomModalProps } from "@/@package/shared/types/modal";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { ReactNode, useCallback, useEffect } from "react";
import {
  BackHandler,
  Platform,
  Pressable,
  View,
  ViewProps,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function CustomModal({
  visible,
  onClose,
  children,
  animationType = "scale",
  position = "center",
  enableBackdropDismiss = true,
  preventDismiss = false,
  enableHaptics = true,
  blurIntensity = 20,
  className = "",
  backdropClassName = "",
  customBackdrop: CustomBackdrop,
  autoClose,
  autoCloseTime = 3000,
  avoidKeyboard = false,
  topInsets = true,
  bottomInsets = true,
}: CustomModalProps) {
  const insets = useSafeAreaInsets();

  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);
  const translateY = useSharedValue(50);

  const triggerHaptic = useCallback(() => {
    if (enableHaptics && Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [enableHaptics]);

  useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => {
        onClose?.();
      }, autoCloseTime || 3000);

      return () => clearTimeout(timer);
    }
  }, [autoClose, autoCloseTime, onClose]);

  // Handle Android back button
  useEffect(() => {
    if (!visible) return;

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (visible) {
          if (preventDismiss) return true; // Consume back, do not close
          triggerHaptic();
          onClose?.();
          return true; // Prevent default behavior
        }
        return false;
      }
    );

    return () => backHandler.remove();
  }, [visible, onClose, triggerHaptic, preventDismiss]);

  // Use a less "bouncy", more subtle easing for the scale animation using withTiming (linear fade/scale)
  // and remove spring-based bounciness
  useEffect(() => {
    if (visible) {
      triggerHaptic();
      opacity.value = withTiming(1, { duration: 200 });

      if (animationType === "scale") {
        scale.value = withTiming(1);
      } else if (animationType === "slide") {
        translateY.value = withSpring(0);
      } else {
        scale.value = withTiming(1);
      }
    } else {
      opacity.value = withTiming(0, { duration: 150 });
      scale.value = withTiming(0.8, { duration: 150 });
      translateY.value = withTiming(50, { duration: 150 });
    }
  }, [visible, animationType]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const contentStyle = useAnimatedStyle(() => {
    const baseStyle = {
      opacity: opacity.value,
    };

    if (animationType === "scale") {
      return {
        ...baseStyle,
        transform: [{ scale: scale.value }],
      };
    } else if (animationType === "slide") {
      return {
        ...baseStyle,
        transform: [{ translateY: translateY.value }],
      };
    }

    return baseStyle;
  });

  const handleBackdropPress = () => {
    if (preventDismiss) return;
    if (enableBackdropDismiss) {
      triggerHaptic();
      onClose?.();
    }
  };

  const getPositionClasses = () => {
    switch (position) {
      case "top":
        return "justify-start pt-20_";
      case "bottom":
        return "justify-end pb-20_";
      default:
        return "justify-center";
    }
  };

  if (!visible) return null;

  const BackdropComponent = CustomBackdrop || DefaultBackdrop;

  // const Wrapper = avoidKeyboard ? AvoidKeyboard : View;
  const Wrapper = View;
  return (
    <Wrapper
      className={`absolute inset-0 z-50 ${getPositionClasses()}`}
      style={{
        paddingTop: topInsets ? insets.top : 0,
        paddingBottom: bottomInsets ? insets.bottom : 0,
      }}>
      {/* Modal Backdrop */}
      <BackdropComponent
        // style={{ zIndex: 100000 }}
        onPress={handleBackdropPress}
        className={backdropClassName}
        blurIntensity={blurIntensity}
      />
      {/* Modal Content */}
      {/* <View
        className={`absolute inset-0 ${getPositionClasses()} pointer-events-none z-50`}> */}
      <Animated.View
        // onPress={handleContentPress}
        style={[contentStyle, { zIndex: 100000 }]}
        className={cn(`pointer-events-auto px-6`, className)}>
        {children}
      </Animated.View>
      {/* </View> */}
    </Wrapper>
  );
}

// Custom Modal Backdrop

export const DefaultBackdrop = ({
  className,
  onPress,
  blurIntensity = 20,
  ...props
}: any) => (
  <AnimatedPressable
    {...props}
    className={`absolute inset-0`}
    // style={{ zIndex: 10000000000 }}
    onPress={onPress}>
    {Platform.OS === "ios" ? (
      <BlurView
        intensity={blurIntensity}
        className={cn("absolute inset-0 bg-black/50", className)}
        // style={{ backgroundColor: "rgba(0, 0, 0, 0.3)" }}
      />
    ) : (
      <View
        className={cn("absolute inset-0 bg-black/60", className)}
        // style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
      />
    )}
  </AnimatedPressable>
);

interface WrapperProps extends ViewProps {
  className?: string;
  contentClassName?: string;
  children: ReactNode;
  footer?: ReactNode;
}

// Custom Modal Wrapper
export const CustomModalWrapper = ({
  className,
  contentClassName,
  children,
  footer,
  ...props
}: WrapperProps) => {
  return (
    <View
      className={cn(
        "bg-light dark:bg-dark-soft rounded-2xl issue__shadow-lg ring-2 ring-blue-300/10 border border-dark/10",
        className
      )}
      {...props}>
      <View className={cn("px-6 py-6", contentClassName)}>{children}</View>
      {footer}
    </View>
  );
};

interface CustomModalFooterProps extends ViewProps {
  children: ReactNode;
}
// Custom Modal Wrapper
export const CustomModalFooter = ({
  className,
  children,
  ...props
}: CustomModalFooterProps) => {
  return (
    <View
      {...props}
      className={cn(
        "px-6 py-4 border-t bg-light-soft rounded-b-2xl border-dark/10 flex-row gap-3 items-center",
        className
      )}>
      {children}
    </View>
  );
};
