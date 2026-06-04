import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { getBoxShadowStyle } from "@/@package/shared/lib/styles.util";
import { cn } from "@/@package/shared/lib/utils";
import { Ionicons } from "@expo/vector-icons";
import { DrawerActions } from "@react-navigation/native";
import { Href, useNavigation, useRouter } from "expo-router";
import React, { ReactNode } from "react";
import {
  Pressable,
  Text,
  TouchableOpacity,
  View,
  ViewProps,
} from "react-native";
import {
  NativeSafeAreaViewProps,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useUnreadCount } from "../../hooks/useNotifications";
import { BarsIcon } from "../icons";
import HeaderContainer from "./header-container";
import { ThemeText } from "./theme-text";
/**
 * Safe area edges for the top of the header
 */
export const SAFE_EDGE_TOP: NativeSafeAreaViewProps["edges"] = [
  "left",
  "right",
  "bottom",
];

/**
 * Header props
 */
interface HeaderProps extends ViewProps {
  back?: boolean;
  contentLeft?: ReactNode;
  title?: ReactNode;
  subtitle?: string;
  centerTitle?: boolean;
  contentRight?: ReactNode;
  contentBottom?: ReactNode;
  showDrawerButton?: boolean; // New prop to control drawer button visibility
  onBack?: () => void;
  backHref?: Href;
  topInsets?: boolean;
  bigTitle?: boolean;

  contentBottomClassName?: string;
  className?: string;

  /**
   * Background color (Tailwind color class)
   * @default "bg-background"
   */
  backgroundColor?: string;

  /**
   * Border color (Tailwind color class)
   * @default "border-gray-200"
   */
  borderColor?: string;

  /**
   * Whether to display a border at the bottom
   * @default true
   */
  showBorder?: boolean;

  /**
   * Whether the header should stick to the top
   * @default false
   */
  sticky?: boolean;

  /**
   * Elevation level (shadow) for the header
   * @default 0
   */
  /** Shadow depth (uses boxShadow per building-native-ui). @default 1 */
  elevation?: 0 | 1 | 2 | 3 | 4 | 5;
}

/**
 * Custom header
 */
export const CustomHeader: React.FC<HeaderProps> = ({
  back = false,
  contentLeft,
  title,
  subtitle,
  centerTitle = false,
  contentRight,
  contentBottom,
  contentBottomClassName = "",
  showDrawerButton = true, // Default to true
  className,
  showBorder = true,
  sticky = false,
  elevation = 0,
  backHref,
  onBack,
  topInsets = true,
  bigTitle = false,
  ...props
}) => {
  const router = useRouter();
  const { colors } = useThemeColor();
  const insets = useSafeAreaInsets();

  // TODO: Center title on IOS by default also if the title is a string
  // const finalCenterTitle =
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (backHref) {
      router.push(backHref);
    } else {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.push("/");
      }
    }
  };

  const isBack = back || backHref || onBack;

  return (
    <View
      {...props}
      accessibilityRole="header"
      style={[{ width: "100%" }, getBoxShadowStyle(elevation), props.style]}
      className={cn(
        "bg-card",
        showBorder && `border-b border-border`,
        sticky && "sticky top-0 z-50",
        className,
      )}>
      {/* Top Insets */}
      {topInsets && (
        <View
          style={{
            height: insets.top,
          }}
        />
      )}

      {/* ============ Header Addons ============ */}
      {/* {!isOnline && (
        <HeaderContainer noBackground className="px-0 py-0">
          <TouchableOpacity
            onPress={handleOnlineToggle}
            className={`flex-1 p-2 items-center ${"bg-destructive-primary"
              }`}>
            <View className="flex-row items-center mb-2">
              <View
                className={`w-3 h-3 rounded-full mr-2 bg-primary`}
              />
              <Text
                className={`font-semibold text-lg
                }`}>
                Offline
              </Text>
            </View>
            <Text
              className={`text-sm
              }`}>
              Tap to go online and start earning
            </Text>
          </TouchableOpacity>
        </HeaderContainer>
      )} */}
      {/* ============ Header Addons ============ */}

      {/* ============ Header Content ============ */}
      <HeaderContainer noBackground>
        {/* Left Content */}
        {!isBack && showDrawerButton && <DrawerButton />}

        {(isBack || contentLeft) && (
          <View className="flex-row items-center _min-w-[20%]">
            {isBack && (
              <TouchableOpacity
                onPress={handleBack}
                className="p-2 -mx-2_ min-h-11 min-w-11 items-center justify-center"
                accessibilityLabel="Go back">
                <Ionicons
                  name="arrow-back"
                  size={20}
                  color={colors.foreground}
                />
              </TouchableOpacity>
            )}
            {contentLeft && contentLeft}
          </View>
        )}

        {/* Center Content */}
        {!bigTitle && (
          <View
            className={`flex-1 justify-center ${centerTitle ? "items-center" : ""}`}>
            {typeof title === "string" ? (
              <Text
                className={`text-foreground-primary ${subtitle ? "mb-[-4px]" : ""}`}
                style={{ fontSize: 20 }}
                numberOfLines={1}>
                {title}
              </Text>
            ) : (
              <View>{title}</View>
            )}

            {subtitle && (
              <Text
                className="text-base text-foreground-muted"
                numberOfLines={1}>
                {subtitle}
              </Text>
            )}
          </View>
        )}

        {/* Right Content */}
        {(contentRight || centerTitle) && (
          <View className="flex-row items-center justify-end gap-x-2.5 min-w-12">
            {contentRight}
          </View>
        )}
      </HeaderContainer>
      {bigTitle && (
        <HeaderContainer noBackground className="px-6">
          <View className={`flex-1 `}>
            {title && (
              <Text
                className={`text-2xl font-semibold text-foreground-primary`}>
                {title}
              </Text>
            )}
            {subtitle && (
              <Text className="text-base text-foreground-muted">
                {subtitle}
              </Text>
            )}
          </View>
        </HeaderContainer>
      )}
      {contentBottom && (
        <HeaderContainer
          noBackground
          className={`px-6 pt-0 ${contentBottomClassName}`}>
          <View className="w-full">{contentBottom}</View>
        </HeaderContainer>
      )}
    </View>
  );
};

/**
 * Drawer button props
 */
interface DrawerButtonProps {
  children?: React.ReactNode;
  showIcon?: boolean;
  className?: string;
}

/**
 * Drawer button
 */
export const DrawerButton = ({
  children,
  showIcon = true,
  className,
}: DrawerButtonProps) => {
  const navigation = useNavigation();
  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  // const { colors } = useThemeColor();

  return (
    <TouchableOpacity
      onPress={openDrawer}
      className={cn("flex-row gap-x-4 items-center", className)}>
      {/* {showIcon && <MaterialIcons name="menu" size={24} color={colors.foreground} />} */}
      {/* {showIcon && <Avatar uri={user?.avatarUrl} />} */}
      {showIcon && (
        <View className="h-11 w-11 shrink-0 border border-border rounded-xl items-center justify-center relative">
          <BarsIcon />
        </View>
      )}

      {typeof children === "string" || typeof children === "number" ? (
        <ThemeText numberOfLines={1}>{children}</ThemeText>
      ) : (
        children
      )}
    </TouchableOpacity>
  );
};

interface NotificationButtonProps {
  href: Href;
}
export const NotificationButton = ({ href }: NotificationButtonProps) => {
  const router = useRouter();
  const { colors } = useThemeColor();
  const unreadCount = useUnreadCount();

  return (
    <Pressable onPress={() => router.push(href)} className="relative px-2">
      <Ionicons
        name="notifications-outline"
        size={24}
        color={colors.foregroundPrimary}
      />
      {/* Notification Bubble */}
      {unreadCount > 0 && (
        <View
          className="absolute w-4 h-4 bg-destructive rounded-full border border-white items-center justify-center"
          style={{
            top: -2,
            right: 4,
          }}>
          <Text className="text-white text-[10px] font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

{
  /* <Pressable onPress={() => router.push("/notifications")} className="relative p-2 rounded-full active:bg-foreground/5 transition-colors">
            <Feather name="bell" size={22} color={colors.foreground} />
          </Pressable> */
}
