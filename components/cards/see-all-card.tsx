import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { Feather } from "@expo/vector-icons";
import { Href, useRouter } from "expo-router";
import React from "react";
import { Pressable } from "react-native";
import { useThemeColor } from "../../hooks/useThemeColor";

interface SeeAllCardProps {
  onPress?: () => void;
  href?: Href;
  label?: string;
}

export const SeeAllCard = ({
  onPress,
  href,
  label = "See All",
}: SeeAllCardProps) => {
  const router = useRouter();
  const { colors } = useThemeColor()

  const handleSeeAll = () => {
    if (onPress) {
      onPress();
      return;
    }
    if (href) {
      router.push(href as any);
    }
  };

  return (
    <Pressable
      onPress={handleSeeAll}
      hitSlop={8}
      className="flex-row items-center gap-1"
      accessibilityRole="button">
      <ThemeText className="text-primary font-semibold fx__nt-raleway-semibold text-sm">
        {label}
      </ThemeText>
      <Feather name="chevron-right" size={16} color={colors.primary} />
    </Pressable>
  );
};
