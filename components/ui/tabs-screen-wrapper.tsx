import { cn } from "@/@package/shared/lib/utils";
import React from "react";
import { View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { SAFE_EDGE_TOP } from "./custom-header";

interface Props {
  children?: React.ReactNode;
  className?: string;
}
export default function TabsScreenWrapper({ children, className }: Props) {
  return (
    <SafeAreaView className={cn("flex-1 bg-background", className)} edges={SAFE_EDGE_TOP}>
      {/* Tabs Space */}
      {children}
    </SafeAreaView>
  );
}

export const TabsScreenBottomGap = () => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        height: insets.bottom + 100,
      }}
    />
  );
};
