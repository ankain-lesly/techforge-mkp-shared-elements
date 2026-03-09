
import React, { useMemo } from "react";
import { StyleProp, ViewStyle } from 'react-native';
import Svg, { Circle, Path } from "react-native-svg";
import { useThemeColor } from "../../hooks/useThemeColor";
export type IconSizes = "sm" | "md" | "lg" | number;

export interface IconProps {
  isActive?: boolean;
  size?: number;
  color?: string;
  inactiveColor?: string;
  strokeWidth?: number; // Override default stroke
  style?: StyleProp<ViewStyle>;
}

/**
 * Standard hook to resolve icon colors based on theme and active state.
 */
export const useIconColor = (isActive: boolean, color?: string, inactiveColorOverride?: string) => {
  const { colors } = useThemeColor();
  return useMemo(() => {
    if (isActive) return color || colors.primary;
    if (inactiveColorOverride) return inactiveColorOverride;
    return color || colors.foregroundSecondary;
  }, [isActive, color, inactiveColorOverride, colors.primary, colors.foregroundSecondary]);
};

export const BarsIcon: React.FC<IconProps> = ({
  isActive = false,
  size = 24,
  color,
  strokeWidth,
  style,
}) => {
  const activeColor = useIconColor(isActive, color);
  const activeStrokeWidth = strokeWidth ?? (isActive ? 2.5 : 2);

  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      style={style}
    >
      <Path
        d="M4 7h16"
        stroke={activeColor}
        strokeWidth={activeStrokeWidth}
        strokeLinecap="round"
      />
      <Path
        d={isActive ? "M4 12h16" : "M4 12h11"}
        stroke={activeColor}
        strokeWidth={activeStrokeWidth}
        strokeLinecap="round"
      />
      <Path
        d={isActive ? "M4 17h10" : "M4 17h2"}
        stroke={activeColor}
        strokeWidth={activeStrokeWidth}
        strokeLinecap="round"
      />
      {!isActive && (
        <Circle cx="18" cy="17" r="1.5" fill={activeColor} />
      )}
    </Svg>
  );
};
