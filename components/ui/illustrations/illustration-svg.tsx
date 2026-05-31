import React from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";

export interface IllustrationSvgProps {
  width?: number;
  height?: number;
  color: string;
  accentColor?: string;
}

export function EmptyOrdersSvg({
  width = 120,
  height = 80,
  color,
  accentColor,
}: IllustrationSvgProps) {
  const accent = accentColor ?? color;
  return (
    <Svg width={width} height={height} viewBox="0 0 120 80" fill="none">
      <Rect x="28" y="18" width="64" height="44" rx="8" stroke={color} strokeWidth="2" />
      <Path d="M40 32h40M40 42h28" stroke={accent} strokeWidth="2" strokeLinecap="round" />
      <Circle cx="88" cy="52" r="10" stroke={accent} strokeWidth="2" />
    </Svg>
  );
}

export function EmptyProductsSvg({ width = 120, height = 80, color, accentColor }: IllustrationSvgProps) {
  const accent = accentColor ?? color;
  return (
    <Svg width={width} height={height} viewBox="0 0 120 80" fill="none">
      <Rect x="24" y="20" width="36" height="36" rx="6" stroke={color} strokeWidth="2" />
      <Rect x="60" y="20" width="36" height="36" rx="6" stroke={accent} strokeWidth="2" />
      <Path d="M32 56h56" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export function EmptyWalletSvg({ width = 120, height = 80, color, accentColor }: IllustrationSvgProps) {
  const accent = accentColor ?? color;
  return (
    <Svg width={width} height={height} viewBox="0 0 120 80" fill="none">
      <Path
        d="M24 28h72a8 8 0 018 8v16a8 8 0 01-8 8H24a8 8 0 01-8-8V36a8 8 0 018-8z"
        stroke={color}
        strokeWidth="2"
      />
      <Circle cx="84" cy="44" r="6" fill={accent} />
      <Path d="M40 44h24" stroke={accent} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export function EmptySearchSvg({ width = 120, height = 80, color, accentColor }: IllustrationSvgProps) {
  const accent = accentColor ?? color;
  return (
    <Svg width={width} height={height} viewBox="0 0 120 80" fill="none">
      <Circle cx="52" cy="36" r="18" stroke={color} strokeWidth="2" />
      <Path d="M64 48l20 16" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
    </Svg>
  );
}

export function EmptyNotificationsSvg({ width = 120, height = 80, color, accentColor }: IllustrationSvgProps) {
  const accent = accentColor ?? color;
  return (
    <Svg width={width} height={height} viewBox="0 0 120 80" fill="none">
      <Path
        d="M48 22h24l4 8h20v28H28V30h20l4-8z"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <Circle cx="60" cy="58" r="4" fill={accent} />
    </Svg>
  );
}

export function EmptyCampaignSvg({ width = 120, height = 80, color, accentColor }: IllustrationSvgProps) {
  const accent = accentColor ?? color;
  return (
    <Svg width={width} height={height} viewBox="0 0 120 80" fill="none">
      <Path d="M36 52V28l24-12 24 12v24" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M48 44h24" stroke={accent} strokeWidth="2" strokeLinecap="round" />
      <Circle cx="60" cy="32" r="4" fill={accent} />
    </Svg>
  );
}

export function EmptyCouponSvg({ width = 120, height = 80, color, accentColor }: IllustrationSvgProps) {
  const accent = accentColor ?? color;
  return (
    <Svg width={width} height={height} viewBox="0 0 120 80" fill="none">
      <Rect x="28" y="24" width="64" height="32" rx="6" stroke={color} strokeWidth="2" />
      <Path d="M52 24v32" stroke={accent} strokeWidth="2" strokeDasharray="4 4" />
      <Circle cx="40" cy="40" r="4" stroke={accent} strokeWidth="2" />
    </Svg>
  );
}

export function EmptyDeliveriesSvg({ width = 120, height = 80, color, accentColor }: IllustrationSvgProps) {
  const accent = accentColor ?? color;
  return (
    <Svg width={width} height={height} viewBox="0 0 120 80" fill="none">
      <Path d="M24 48h56l8-16H32l-8 16z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Circle cx="40" cy="52" r="6" stroke={accent} strokeWidth="2" />
      <Circle cx="72" cy="52" r="6" stroke={accent} strokeWidth="2" />
      <Path d="M48 32h24" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export function ErrorNetworkSvg({ width = 120, height = 80, color, accentColor }: IllustrationSvgProps) {
  const accent = accentColor ?? color;
  return (
    <Svg width={width} height={height} viewBox="0 0 120 80" fill="none">
      <Circle cx="60" cy="36" r="22" stroke={color} strokeWidth="2" />
      <Path d="M48 36h24M60 24v24" stroke={accent} strokeWidth="2" strokeLinecap="round" />
      <Path d="M36 58h48" stroke={color} strokeWidth="2" strokeLinecap="round" strokeDasharray="6 6" />
    </Svg>
  );
}
