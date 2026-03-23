import { cn } from "@/@package/shared/lib/utils";
import { CustomModalProps } from "@/@package/shared/types/modal";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect } from "react";
import {
  BackHandler,
  Platform,
  View
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DefaultBackdrop } from "./custom-modal-ui";

export {
  CustomModalFooter, CustomModalWrapper, DefaultBackdrop
} from "./custom-modal-ui";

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
  blurTint,
  className = "",
  backdropClassName = "",
  customBackdrop: CustomBackdrop,
  autoClose,
  autoCloseTime = 3000,
  avoidKeyboard = false,
  topInsets = true,
  bottomInsets = true,
}: CustomModalProps) {
  const resolvedBlurTint = blurTint ?? (Platform.OS === "ios" ? "systemMaterial" : undefined);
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
  }, [visible, animationType, triggerHaptic, opacity, scale, translateY]);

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
        style={backdropStyle}
        onPress={handleBackdropPress}
        className={backdropClassName}
        blurIntensity={blurIntensity}
        blurTint={resolvedBlurTint}
      />
      {/* Modal Content */}
      {/* <View
        className={`absolute inset-0 ${getPositionClasses()} pointer-events-none z-50`}> */}
      <Animated.View
        style={[
          contentStyle,
          { zIndex: 100000 },
          Platform.OS === "ios" && { borderCurve: "continuous" as const },
        ]}
        className={cn(`pointer-events-auto px-6`, className)}>
        {children}
      </Animated.View>
      {/* </View> */}
    </Wrapper>
  );
}