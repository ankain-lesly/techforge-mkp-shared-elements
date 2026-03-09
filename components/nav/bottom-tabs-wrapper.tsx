import { useNotifications } from '@/@package/shared/hooks/useNotifications'
import React, { JSX, ReactNode } from 'react'
import { GestureResponderEvent, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BOTTOM_TABBAR_HEIGHT } from '../../constants'
import useDeviceNetInfo from '../../hooks/useDeviceNetInfo'
import { shadows } from '../../lib/styles.util'
import { cn } from '../../lib/utils'


interface Props {
  children: ReactNode
  className?: string
}
export default function BottomTabsWrapper({ children, className }: Props) {
  const { isConnected } = useDeviceNetInfo()
  const insets = useSafeAreaInsets()

  return (
    <>
      <View style={{
        height: insets.bottom + BOTTOM_TABBAR_HEIGHT
      }} />
      <View
        className={cn(
          "absolute left-0 right-0 bottom-0 px-4 pt-2",
          className,
          !isConnected && "bg-destructive border-t border-gray-200 "
        )}
        style={{
          ...shadows.lg,
          paddingBottom: insets.bottom + 4,
        }}>
        {children}
      </View>
    </>
  )
}

interface CustomButtonProps {
  isFocused: boolean;
  onPress: (event?: GestureResponderEvent) => void;
  onLongPress?: (event?: GestureResponderEvent) => void;
  options: {
    title?: string;
    tabBarAccessibilityLabel?: string;
    tabBarButtonTestID?: string;
  };
  icon: JSX.Element;
}

export const TabbarButton: React.FC<CustomButtonProps> = ({
  isFocused,
  onPress,
  onLongPress,
  options,
  icon,
}) => {
  const { unreadCount } = useNotifications();

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={options.tabBarAccessibilityLabel}
      testID={options.tabBarButtonTestID}
      className="relative"
      onPress={onPress}
      onLongPress={onLongPress}>
      <View
        className={`flex-row gap-2 items-center justify-center relative ${isFocused ? "" : ""
          // isFocused ? "pr-4 pl-2" : ""
          }`}
        style={{
          width: 44,
          height: 44,
        }}>
        {/* Background */}
        <View
          className={`absolute inset-0 rounded-full border-foreground issue__shadow-sm bg-foreground`}
          style={[
            {
              // width: isFocused ? undefined : 0,
              width: 0,
            },
            // backgroundStyle // from reanimated
          ]}
        />

        {/* Icon */}
        <View
          className={cn(
            "relative items-center justify-center",
            isFocused ? "" : ""
          )}>
          {icon}

          {/* Notification Bubble */}
          {options.title === "Alerts" && unreadCount > 0 && (
            <View
              className="absolute bg-destructive rounded-full"
              style={{
                top: isFocused ? 2 : -2,
                right: isFocused ? 2 : -2,
                width: 12,
                height: 12,
              }}
            />
          )}
        </View>
        {/* Title | Label */}
        {/* {isFocused && (
          <Text className={`text-sm text-background font-semibold`}>
            {options.title}
          </Text>
        )} */}
      </View>
    </TouchableOpacity>
  );
};
