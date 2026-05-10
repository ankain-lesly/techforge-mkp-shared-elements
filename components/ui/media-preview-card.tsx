import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface MediaPreviewCardProps {
  path: string;
  label: string;
  onPress: () => void;
  onPreview?: () => void;
}

export const MediaPreviewCard = ({
  path,
  label,
  onPress,
  onPreview,
}: MediaPreviewCardProps) => {
  const { colors } = useThemeColor();

  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-row items-center bg-foreground/5 p-3 rounded-2xl gap-3 border border-foreground/5 mt-2">
      <View className="size-12 rounded-xl overflow-hidden bg-foreground/10">
        <Image
          source={{ uri: path }}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
        />
        {onPreview && (
          <TouchableOpacity
            onPress={onPreview}
            className="absolute inset-0 bg-black/10 items-center justify-center">
            <Feather name="maximize-2" size={12} color="white" />
          </TouchableOpacity>
        )}
      </View>
      <View className="flex-1">
        <ThemeText className="text-sm font-bold text-foreground">
          {label}
        </ThemeText>
        <ThemeText className="text-xs text-foreground-muted">
          Tap to view proof detail
        </ThemeText>
      </View>
      <Feather name="chevron-right" size={16} color={colors.foregroundMuted} />
    </TouchableOpacity>
  );
};
