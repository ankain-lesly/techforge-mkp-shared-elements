import { TabsScreenBottomGap } from "@/@package/shared/components/ui/tabs-screen-wrapper";
import { cn } from "@/@package/shared/lib/utils";
import React from "react";
import { View, ViewProps } from "react-native";

export interface ListScreenLayoutProps extends ViewProps {
  header?: React.ReactNode;
  children: React.ReactNode;
  withBottomGap?: boolean;
}

/**
 * Optional wrapper for list screens: header slot + content + tab safe gap.
 */
export function ListScreenLayout({
  header,
  children,
  withBottomGap = true,
  className,
  ...props
}: ListScreenLayoutProps) {
  return (
    <View className={cn("flex-1 bg-background", className)} {...props}>
      {header}
      {children}
      {withBottomGap ? <TabsScreenBottomGap /> : null}
    </View>
  );
}
