import { Feather } from "@expo/vector-icons";
import { Href, router } from "expo-router";
import { ReactNode } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useThemeColor } from "../../hooks/useThemeColor";
import { cn } from "../../lib/utils";
import { ThemeText } from "../ui/theme-text";

export interface QuickActionItem {
  id: string;
  name: string;
  description: string;
  icon: keyof typeof Feather.glyphMap; // Ensures icon name is valid
  iconBgColor?: string; // Tailwind color class for background (e.g., 'bg-blue-100')
  iconColor?: string; // Tailwind color class for icon (e.g., '#3B82F6')
  href?: Href;
  onPress?: () => void;
}

export type CardVariantType = "simple" | "card";

interface GridProps {
  actions: QuickActionItem[];
  actionsTitle?: string;
  headingRight?: ReactNode;
  cardVariant?: CardVariantType;
}

// {/* Grid container */}
export const QuickActionsGrid = ({
  actions,
  actionsTitle,
  headingRight,
  cardVariant = "card",
}: GridProps) => {
  const { colors } = useThemeColor();
  const hasHeader = actionsTitle || headingRight;
  return (
    <View className={hasHeader ? "mt-6 mb-8" : ""}>
      {hasHeader && (
        <View className="px-4 flex-row items-center justify-between mb-4">
          <ThemeText className="text-lg font-semibold text-foreground tracking-tight">
            {actionsTitle}
          </ThemeText>
          <View>{headingRight}</View>
        </View>
      )}
      <View
        className={cn(
          "",
          cardVariant === "simple" && "items-start flex-row flex-wrap gap-4",
          cardVariant === "card" && "flex-row flex-wrap justify-between",
        )}
      >
        {actions.map(
          (
            {
              iconBgColor = colors.card,
              iconColor = colors.foregroundMuted,
              ...item
            },
            id,
          ) => {
            if (cardVariant === "card")
              return (
                <ActionCard
                  key={id}
                  item={item}
                  iconBgColor={iconBgColor}
                  iconColor={iconColor}
                />
              );
            if (cardVariant === "simple")
              return (
                <ActionCardSimple
                  key={id}
                  item={item}
                  iconBgColor={iconBgColor}
                  iconColor={iconColor}
                />
              );
          },
        )}
      </View>
    </View>
  );
};
export interface ActionCardProps {
  item: QuickActionItem;
  iconBgColor?: string;
  iconColor?: string;
}

export const ActionCard = ({
  item,
  iconBgColor,
  iconColor,
}: ActionCardProps) => {
  const { colors } = useThemeColor();
  return (
    <TouchableOpacity
      key={item.id}
      onPress={() => (item.href ? router.push(item.href) : item.onPress?.())}
      className="w-[48%] mb-4 bg-card rounded-3xl p-4 shadow_ border border-border" // w-[48%] for two columns with space, aspect-square for equal height/width
    >
      {/* Icon */}
      <View
        className={`w-12 h-12 rounded-full items-center justify-center mb-3`}
        style={{ backgroundColor: iconBgColor || colors.backgroundPrimary }}
      >
        <Feather
          name={item.icon}
          size={22}
          color={iconColor || colors.foreground}
        />
      </View>
      {/* Title */}
      <Text className="text-foreground font-semibold text-base mb-1">
        {item.name}
      </Text>
      {/* Description */}
      <Text className="text-foreground-primary text-xs">
        {item.description}
      </Text>
    </TouchableOpacity>
  );
};

export const ActionCardSimple = ({
  item,
  iconBgColor,
  iconColor,
}: ActionCardProps) => {
  const { colors } = useThemeColor();
  return (
    <TouchableOpacity
      key={item.id}
      onPress={() => (item.href ? router.push(item.href) : item.onPress?.())}
      className="flex-row items-center gap-4 bg-card rounded-3xl p-4 border border-border"
    >
      {/* Icon */}
      <View
        className={`w-10 rounded-full items-center justify-center`}
        style={{ backgroundColor: iconBgColor || colors.backgroundPrimary }}
      >
        <Feather
          name={item.icon}
          size={22}
          color={iconColor || colors.foreground}
        />
      </View>
      {/* Title */}
      <Text className="text-foreground font-semibold text-base mb-1">
        {item.name}
      </Text>
    </TouchableOpacity>
  );
};
