import useDeviceNetInfo from "@/@package/shared/hooks/useDeviceNetInfo";
import { Feather } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { Alert, Animated, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BOTTOM_TABBAR_HEIGHT } from "../../constants";
import { useThemeColor } from "../../hooks/useThemeColor";
import Button from "../ui/button";
import { ThemeText } from "../ui/theme-text";

export default function NetworkStatusBar() {
  const { isConnected } = useDeviceNetInfo();
  const insets = useSafeAreaInsets();
  const { colors } = useThemeColor();

  const slideAnim = React.useRef(new Animated.Value(0)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  const SHAPE_HEIGHT = BOTTOM_TABBAR_HEIGHT;
  const FINAL_TRANSFORM_Y = insets.bottom + SHAPE_HEIGHT + 100;

  // const [isVisible, setIsVisible] = useState(false);

  // useEffect(() => {
  //   if (!isConnected) setIsVisible(true);
  // }, [isConnected]);

  useEffect(() => {
    if (!isConnected) {
      // Slide in
      Animated.timing(slideAnim, {
        toValue: -FINAL_TRANSFORM_Y,
        duration: 300,
        useNativeDriver: true,
      }).start();
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      // Slide out
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, opacityAnim, slideAnim]);

  const handleDismiss = () => {
    // Slide out
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // Opacity
    Animated.timing(opacityAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  if (isConnected) return null;

  const textHeight = 30;

  // if (!isVisible) return null;
  return (
    <Animated.View
      className="z-50 px-8 absolute w-full items-center justify-center"
      style={{
        bottom: -SHAPE_HEIGHT,
        // marginTop: -textHeight,
        transform: [{ translateY: slideAnim }],
        opacity: opacityAnim,
        // paddingBottom: insets.bottom,
      }}>
      <View
        style={{
          height: SHAPE_HEIGHT,
        }}
        className="max-w-xs flex-row items-center justify-between px-5 pr-3 rounded-3xl gap-4 bg-destructive/70">
        <View
          className="bg-destructive__rounded-2xl_px-4 flex-row items-center justify-center"
          style={{
            height: textHeight,
          }}>
          <Feather name="wifi-off" size={16} color={colors.foreground} />
          <ThemeText className="font-medium ml-2">No Connections</ThemeText>
        </View>

        {/* Right Actions */}
        <View className="flex-row items-center justify-between gap-2">
          <Button
            size="xs"
            text={"Set"}
            onPress={() => {
              Alert.alert("Open Mobile Network settings to enable connection");
            }}
            variant="theme"
          />
          <Button
            size="sm"
            className="px-3"
            variant="ghost"
            leftIcon={"x"}
            onPress={handleDismiss}
          />
        </View>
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
