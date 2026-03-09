import { Feather } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { Animated, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import useDeviceNetInfo from "../../hooks/useDeviceNetInfo";

export default function NetworkStatusBar() {
  const { isConnected } = useDeviceNetInfo();
  const insets = useSafeAreaInsets();

  const slideAnim = React.useRef(new Animated.Value(50)).current;

  useEffect(() => {
    if (!isConnected) {
      // Slide in
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      // Slide out
      Animated.timing(slideAnim, {
        toValue: 50,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isConnected, slideAnim]);

  if (isConnected) return null;

  const barHeight = Math.max(30, insets.top);

  return (
    <Animated.View
      className="bg-destructive/20 z-50"
      style={{
        // marginBottom: -barHeight,
        transform: [{ translateY: slideAnim }],
        paddingBottom: insets.bottom,
      }}>
      <View
        className="px-4 pt-1 flex-row items-center justify-center"
        style={{
          // height: barHeight,
        }}>
        <Feather name="wifi-off" size={16} color="white" />
        <Text className="text-white font-medium ml-2">No Connections</Text>
      </View>
    </Animated.View>
  );
}

//  <View
//    className="bg-background-primary absolute bottom-0 left-0 right-0"
//    style={{
//      paddingBottom: insets.top,
//    }}>
//    <View
//      className="h-8 items-center justify-center"
//      style={{
//        height: 32,
//      }}>
//      <Text className="text-sm text-foreground-primary font-semibold text-center">
//        No Connections
//      </Text>
//    </View>
//  </View>;
