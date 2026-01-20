import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from "react-native";

interface AvoidKeyboardProps {
  children: React.ReactNode;
  enabled?: boolean;
  style?: any;
  contentContainerStyle?: any;
  keyboardVerticalOffset?: number;
  backgroundColor?: string;
  showsVerticalScrollIndicator?: boolean;
  bounces?: boolean;
  keyboardShouldPersistTaps?: "always" | "never" | "handled";
  automaticallyAdjustKeyboardInsets?: boolean;
  className?: string;
}

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export const AvoidKeyboard = ({
  className,
  children,
  enabled = true,
  style,
  contentContainerStyle,
  keyboardVerticalOffset,
  backgroundColor = "",
  showsVerticalScrollIndicator = false,
  bounces = false,
  keyboardShouldPersistTaps = "handled",
  automaticallyAdjustKeyboardInsets = true,
}: AvoidKeyboardProps) => {
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    if (!enabled) return;

    const showSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (e) => {
        setKeyboardHeight(e.endCoordinates?.height || 0);
      }
    );

    const hideSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        setKeyboardHeight(0);
      }
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [enabled]);

  // If disabled, just render plain container
  if (!enabled) {
    return (
      <View className={className} style={[{ flex: 1, backgroundColor }, style]}>
        {children}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[
        {
          // height: SCREEN_HEIGHT - keyboardHeight, // 👈 directly subtract keyboard height

          flex: 1,
          // backgroundColor,
          // ...StyleSheet.absoluteFillObject,
          top: 0,
        },
        style,
      ]}
      className={className}
      keyboardVerticalOffset={
        keyboardVerticalOffset || (Platform.OS === "ios" ? 40 : 0)
      }>
      <View
        style={{
          flex: 1,
        }}>
        <ScrollView
          showsVerticalScrollIndicator={showsVerticalScrollIndicator}
          contentContainerStyle={[
            {
              flexGrow: 1,
              justifyContent: "center",
              paddingHorizontal: keyboardHeight > 0 ? 20 : 0,
            },
            contentContainerStyle,
          ]}
          keyboardShouldPersistTaps={keyboardShouldPersistTaps}
          bounces={bounces}
          automaticallyAdjustKeyboardInsets={
            automaticallyAdjustKeyboardInsets && Platform.OS === "ios"
          }
          keyboardDismissMode="interactive">
          {children}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
};
