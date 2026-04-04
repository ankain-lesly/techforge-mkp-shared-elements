import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { ALL_VALUE, cn } from "@/@package/shared/lib/utils";
import {
  Feather,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import React, { useMemo, useRef, useState } from "react";
import { FlatList, TouchableOpacity, View } from "react-native";
import { useThemeColor } from "../../hooks/useThemeColor";
import { RenderIcon } from "./render-icon";

export interface TabItemProps {
  icon?:
    | keyof typeof MaterialIcons.glyphMap
    | keyof typeof MaterialCommunityIcons.glyphMap
    | keyof typeof Ionicons.glyphMap
    | keyof typeof Feather.glyphMap;
  iconFamily?:
    | "MaterialIcons"
    | "MaterialCommunityIcons"
    | "Ionicons"
    | "Feather";
  label: string;
  value: string;

  // description?: string;
  // progress: number;
  // isActive?: boolean;
}

export interface CustomTabsProps {
  tabs: TabItemProps[];
  className?: string;
  onTabPress?: (tab: TabItemProps) => void;
  allLabel?: string;
  showAllLabel?: boolean;
  fillTab?: boolean;
}

export const CustomTabs = ({
  tabs = [],
  className,
  onTabPress,
  fillTab,
  allLabel = "All",
  showAllLabel = true,
}: CustomTabsProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const topTabsRef = useRef<any>(null);
  const { colors } = useThemeColor();

  // Sync Content when tapping a top tab
  const handleTabPress = (index: number) => {
    setActiveIndex(index);

    topTabsRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.5,
    });
  };

  const TABS = useMemo((): TabItemProps[] => {
    if (!showAllLabel) return tabs;
    return [{ value: ALL_VALUE, label: allLabel }, ...tabs];
  }, [allLabel, showAllLabel, tabs]);

  return (
    <View
      className={cn(
        "border-b border-b-border bg-background-secondary/20",
        className,
      )}>
      <FlatList
        ref={topTabsRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        data={TABS}
        keyExtractor={(item) => item.value}
        contentContainerStyle={{
          paddingHorizontal: 16,
          gap: 4,
          // minWidth: "100%",
        }}
        // columnWrapperStyle={{
        //   flex: 1,
        //   backgroundColor: "red",
        //   // minWidth: "100%",
        // }}
        renderItem={({ item, index }) => {
          const isActive = activeIndex === index;
          return (
            <View className="relative" style={{ marginBottom: -1 }}>
              <TouchableOpacity
                className="flex-row items-center px-4 py-1.5 gap-2"
                style={{ height: 34 }}
                onPress={() => {
                  handleTabPress(index);
                  onTabPress?.(item);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Filter by ${item.label}`}>
                {/* Could show item.imageUrl as icon/avatar here if needed */}
                <RenderIcon
                  icon={item.icon}
                  iconFamily={item.iconFamily}
                  color={isActive ? colors.primary : colors.foregroundMuted}
                />
                <ThemeText
                  // numberOfLines={1}
                  className={`text-sm font-semibold ${isActive ? "text-primary" : "text-foreground-muted"}`}>
                  {item.label}
                </ThemeText>
              </TouchableOpacity>
              {isActive && (
                <View
                  className={`absolute h-1 left-0 right-0 bottom-0 w-full border-b rounded-t-2xl bg-primary`}
                />
              )}
            </View>
          );
        }}
      />
    </View>
  );
};

// const CATEGORY_ICON_RULES = [
//   {
//     keywords: ["restaurant", "food", "dining"],
//     icon: "silverware-fork-knife",
//     family: "MaterialCommunityIcons",
//   },
//   {
//     keywords: ["fast-food", "burger", "pizza"],
//     icon: "fast-food",
//     family: "Ionicons",
//   },
//   {
//     keywords: ["cafe", "coffee"],
//     icon: "coffee",
//     family: "Feather",
//   },
//   {
//     keywords: ["bakery", "pastry", "cake"],
//     icon: "cake-variant",
//     family: "MaterialCommunityIcons",
//   },
//   {
//     keywords: ["grocery", "market", "supermarket"],
//     icon: "shopping-basket",
//     family: "MaterialIcons",
//   },
//   {
//     keywords: ["drink", "juice", "smoothie"],
//     icon: "cup",
//     family: "MaterialCommunityIcons",
//   },
//   {
//     keywords: ["seafood", "fish"],
//     icon: "fish",
//     family: "MaterialCommunityIcons",
//   },
//   {
//     keywords: ["meat", "butcher"],
//     icon: "food-steak",
//     family: "MaterialCommunityIcons",
//   },
//   {
//     keywords: ["pharmacy", "medicine"],
//     icon: "medical-services",
//     family: "MaterialIcons",
//   },
// ];

// export function getCategoryIcon(slug: string) {
//   if (!slug) {
//     return {
//       icon: "storefront",
//       family: "MaterialIcons",
//     };
//   }

//   const normalized = slug.toLowerCase();

//   const match = CATEGORY_ICON_RULES.find((rule) =>
//     rule.keywords.some((keyword) => normalized.includes(keyword)),
//   );

//   if (match) return match;

//   // fallback
//   return {
//     icon: "storefront",
//     family: "MaterialIcons",
//   };
// }
