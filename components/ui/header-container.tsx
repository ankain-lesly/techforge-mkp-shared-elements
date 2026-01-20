import { shadowElevationStyles } from "@/@package/shared/lib/styles.util";
import { cn } from "@/@package/shared/lib/utils";
import React from "react";
import { View, ViewProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Props extends ViewProps {
  className?: string;
  children?: React.ReactNode; // Add children prop
  topInsets?: boolean;
  contentClassName?: string;
  showBorder?: boolean;
  noBackground?: boolean;
  elevation?: 0 | 1 | 2 | 3 | 4 | 5;
}
export default function HeaderContainer({
  children,
  className,
  topInsets = false,
  contentClassName,
  showBorder = false,
  noBackground = false,
  elevation = 0,
  ...props
}: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        shadowElevationStyles[elevation],
        props.style,
      ]}
      className={cn(
        "px-4 py-3",
        !noBackground && "bg-light",
        showBorder && `border-b border-border/50`,
        className
      )}
      {...props}>
      {topInsets && (
        <View
          style={{
            height: insets.top,
          }}
        />
      )}
      <View
        className={cn(
          "min-h-20_ flex-row justify-between items-center gap-x-4 w-full",
          contentClassName
        )}>
        {children}
      </View>
    </View>
  );
}
