import { Ionicons } from "@expo/vector-icons";
import React, { useCallback } from "react";
import {
  Animated,
  ColorValue,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ToastComp from "react-native-toast-message";
import { useThemeColor } from "../hooks/useThemeColor";
import { getBoxShadowStyle } from "./styles.util";
import { cn } from "./utils";

// Custom Toast Component with smooth animations
const CustomToast = ({
  type,
  text1,
  text2,
  props,
  isVisible,
  onHide,
  onPress,
}: any) => {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;
  const { colors } = useThemeColor();

  React.useEffect(() => {
    if (isVisible) {
      // Show animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Hide animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 50,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isVisible, fadeAnim, slideAnim]);

  type ToastConfig = {
    bgClass: string;
    iconColor: ColorValue;
    icon: keyof typeof Ionicons.glyphMap;
    borderClass: string;
  };

  const getToastConfig = useCallback((): ToastConfig => {
    switch (type) {
      case "success":
        return {
          bgClass: "bg-white dark:bg-background",
          iconColor: colors.primary,
          icon: "checkmark-circle",
          borderClass: "border-background-secondary",
        };
      case "error":
        return {
          bgClass: "bg-white dark:bg-background",
          iconColor: colors.destructive,
          icon: "close-circle",
          borderClass: "border-background-secondary",
        };
      case "warning":
        return {
          bgClass: "bg-white dark:bg-background",
          iconColor: colors.foreground,
          icon: "warning",
          borderClass: "border-background-secondary",
        };
      case "info":
        return {
          bgClass: "bg-white dark:bg-background",
          iconColor: colors.foreground,
          icon: "information-circle",
          borderClass: "border-background-secondary",
        };
      default:
        return {
          bgClass: "bg-white dark:bg-background",
          iconColor: colors.foreground,
          icon: "notifications",
          borderClass: "border-border",
        };
    }
  }, [colors, type]);
  // const getToastConfig = () => {
  //   switch (type) {
  //     case "success":
  //       return {
  //         backgroundColor: "#10b981",
  //         iconColor: "white",
  //         icon: "checkmark-circle",
  //         borderColor: "#059669",
  //       };
  //     case "error":
  //       return {
  //         backgroundColor: "#ef4444",
  //         iconColor: "white",
  //         icon: "close-circle",
  //         borderColor: "#dc2626",
  //       };
  //     case "warning":
  //       return {
  //         backgroundColor: "#f59e0b",
  //         iconColor: "white",
  //         icon: "warning",
  //         borderColor: "#d97706",
  //       };
  //     case "info":
  //       return {
  //         backgroundColor: "#3b82f6",
  //         iconColor: "white",
  //         icon: "information-circle",
  //         borderColor: "#2563eb",
  //       };
  //     default:
  //       return {
  //         backgroundColor: colors.background,
  //         iconColor: colors.foreground,
  //         icon: "notifications",
  //         borderColor: colors.border,
  //       };
  //   }
  // };

  const config = getToastConfig();
  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
        marginHorizontal: 20,
        marginBottom: 10,
        zIndex: 100050,
      }}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.9}
        className={cn(
          "rounded-xl px-4 py-2 flex-row items-center shadow-sm bg-primary border",
          config.bgClass,
          config.borderClass
        )}
        style={{
          // ...getBoxShadowStyle(5),
          // borderWidth: 1,
        }}>
        {/* Icon */}
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: "rgba(255, 255, 255, 0.2)",
            justifyContent: "center",
            alignItems: "center",
            marginRight: 12,
          }}>
          <Ionicons name={config.icon} size={20} color={config.iconColor} />
        </View>

        {/* Content */}
        <View
        //  style={{ flex: 1 }}
        >
          {text1 && (
            <Text
              className={cn(
                "font-medium text-[15px] text-foreground"
              )}>
              {text1}
            </Text>
          )}
          {text2 && (
            <Text className={cn("text-[14px] leading-[18px] text-foreground-secondary mt-1")}>
              {text2}
            </Text>
          )}
        </View>

        {/* Close Button */}
        {/* <TouchableOpacity
          onPress={onHide}
          style={{
            width: 24,
            height: 24,
            borderRadius: 12,
            backgroundColor: "rgba(255, 255, 255, 0.2)",
            justifyContent: "center",
            alignItems: "center",
            marginLeft: 8,
          }}>
          <Ionicons name="close" size={16} color="white" />
        </TouchableOpacity> */}
      </TouchableOpacity>
    </Animated.View>
  );
};

// Success Toast Component
export const SuccessToast = (props: any) => (
  <CustomToast {...props} type="success" />
);

// Error Toast Component
export const ErrorToast = (props: any) => (
  <CustomToast {...props} type="error" />
);

// Warning Toast Component
export const WarningToast = (props: any) => (
  <CustomToast {...props} type="warning" />
);

// Info Toast Component
export const InfoToast = (props: any) => <CustomToast {...props} type="info" />;

// Loading Toast Component
export const LoadingToast = ({
  text1,
  text2,
  props,
  isVisible,
  onHide,
}: any) => {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;
  const spinAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (isVisible) {
      // Show animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // Start spinning animation
      Animated.loop(
        Animated.timing(spinAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      ).start();
    } else {
      // Hide animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 50,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isVisible, fadeAnim, slideAnim, spinAnim]);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
        marginHorizontal: 20,
        marginBottom: 10,
      }}>
      <View
        style={{
          backgroundColor: "#6366f1",
          borderRadius: 12,
          padding: 16,
          flexDirection: "row",
          alignItems: "center",
          ...getBoxShadowStyle(5),
          borderWidth: 1,
          borderColor: "#4f46e5",
          minHeight: 60,
        }}>
        {/* Spinning Icon */}
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: "rgba(255, 255, 255, 0.2)",
            justifyContent: "center",
            alignItems: "center",
            marginRight: 12,
          }}>
          <Animated.View
            style={{
              transform: [{ rotate: spin }],
            }}>
            <Ionicons name="refresh" size={20} color="white" />
          </Animated.View>
        </View>

        {/* Content */}
        <View style={{ flex: 1 }}>
          {text1 && (
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "white",
                marginBottom: text2 ? 4 : 0,
              }}>
              {text1}
            </Text>
          )}
          {text2 && (
            <Text
              style={{
                fontSize: 14,
                color: "rgba(255, 255, 255, 0.9)",
                lineHeight: 18,
              }}>
              {text2}
            </Text>
          )}
        </View>
      </View>
    </Animated.View>
  );
};

// Main Toast Configuration
export const toastConfig = {
  success: (props: any) => <SuccessToast {...props} />,
  error: (props: any) => <ErrorToast {...props} />,
  warning: (props: any) => <WarningToast {...props} />,
  info: (props: any) => <InfoToast {...props} />,
  loading: (props: any) => <LoadingToast {...props} />,
};

// Helper functions for easy toast usage
export const showToast = {
  // success: (title: string, _message?: string, config?: Partial<ToastConfig>) => {
  success: (title: string, config?: Partial<ToastConfig>) => {
    const mergedConfig = { ...defaultToastConfigs.success, ...config };

    ToastComp.show({
      type: "success",
      text1: title,
      // text2: message,
      ...mergedConfig,
    });
  },

  // error: (title: string, _message?: string, config?: Partial<ToastConfig>) => {
  error: (title: string, config?: Partial<ToastConfig>) => {
    const mergedConfig = { ...defaultToastConfigs.error, ...config };
    ToastComp.show({
      type: "error",
      text1: title,
      // text2: message,
      ...mergedConfig,
    });
  },

  // warning: (title: string, _message?: string, config?: Partial<ToastConfig>) => {
  warning: (title: string, config?: Partial<ToastConfig>) => {
    const mergedConfig = { ...defaultToastConfigs.warning, ...config };
    ToastComp.show({
      type: "warning",
      text1: title,
      // text2: message,
      ...mergedConfig,
    });
  },

  // info: (title: string, _message?: string, config?: Partial<ToastConfig>) => {
  info: (title: string, config?: Partial<ToastConfig>) => {
    const mergedConfig = { ...defaultToastConfigs.info, ...config };
    ToastComp.show({
      type: "info",
      text1: title,
      // text2: message,
      ...mergedConfig,
    });
  },

  // loading: (title: string, _message?: string, config?: Partial<ToastConfig>) => {
  loading: (title: string, config?: Partial<ToastConfig>) => {
    const mergedConfig = { ...defaultToastConfigs.loading, ...config };
    ToastComp.show({
      type: "loading",
      text1: title,
      // text2: message,
      ...mergedConfig,
    });
  },

  hide: () => {
    ToastComp.hide();
  },
};

// Main Toast Configuration
export const LToast = showToast;

// Simple toast function for quick messages
export const toast = (
  message: string,
  type: "success" | "error" | "warning" | "info" = "info",
  config?: Partial<ToastConfig>
) => {
  switch (type) {
    case "success":
      // return showToast.success(message, undefined, config);
      return showToast.success(message, config);
    case "error":
      // return showToast.error(message, undefined, config);
      return showToast.error(message, config);
    case "warning":
      // return showToast.warning(message, undefined, config);
      return showToast.warning(message, config);
    case "info":
    default:
      return showToast.info(message);
  }
};

// Toast Types
export type ToastType = "success" | "error" | "warning" | "info" | "loading";

// Toast Props Interface
export interface ToastProps {
  type: ToastType;
  text1?: string;
  text2?: string;
  visibilityTime?: number;
  autoHide?: boolean;
  topOffset?: number;
  bottomOffset?: number;
  position?: "top" | "bottom";
  onShow?: () => void;
  onHide?: () => void;
  onPress?: () => void;
}

// Toast Configuration Interface
export interface ToastConfig {
  visibilityTime?: number;
  autoHide?: boolean;
  topOffset?: number;
  bottomOffset?: number;
  position?: "top" | "bottom";
  onShow?: () => void;
  onHide?: () => void;
  onPress?: () => void;
}

// Default Toast Configurations
export const defaultToastConfigs: Record<ToastType, ToastConfig> = {
  success: {
    visibilityTime: 5000,
    autoHide: true,
    topOffset: 60,
    position: "top",
  },
  error: {
    visibilityTime: 5000,
    autoHide: true,
    topOffset: 60,
    position: "top",
  },
  warning: {
    visibilityTime: 5000,
    autoHide: true,
    topOffset: 60,
    position: "top",
  },
  info: {
    visibilityTime: 5000,
    autoHide: true,
    topOffset: 60,
    position: "top",
  },
  loading: {
    visibilityTime: 0,
    autoHide: false,
    topOffset: 60,
    position: "top",
  },
};
