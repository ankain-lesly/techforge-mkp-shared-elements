import { SeeAllCard } from '@/@package/shared/components/cards/see-all-card';
import { ThemeText } from '@/@package/shared/components/ui/theme-text';
import { useThemeColor } from '@/@package/shared/hooks/useThemeColor';
import { Href } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { cn } from '../../lib/utils';

export const SectionFlashHeader = ({ title, label, href }: { title: string, label: string, href?: Href }) => {
  const { colors } = useThemeColor();
  return (
    <View className="px-6 flex-row justify-between items-end mt-10 mb-5">
      <View>
        {/* <ThemeText className="text-secondary font-black text-[10px] uppercase tracking-[3px] mb-1">{label}</ThemeText> */}
        {/* <ThemeText className="text-2xl font-black text-foreground-primary italic">{title}</ThemeText> */}
        <ThemeText className="text-foreground-muted font-black text-[10px] uppercase tracking-[3px] mb-1">{label}</ThemeText>
        <ThemeText className="text-lg font-semibold text-foreground tracking-tight">{title}</ThemeText>
      </View>
      {href && (
        <SeeAllCard href={href} />
      )}
    </View>
  );
};


export const SectionHeader = ({ title, href, className }: { title: string, href?: Href, className?: string }) => {
  return (
    <View className={cn("my-4 px-6 flex-row justify-between items-end", className)}>
      <ThemeText className="text-lg font-semibold text-foreground tracking-tight">
        {title}
      </ThemeText>
      {href && (
        <SeeAllCard href={href} />
      )}
    </View>
  );
};
