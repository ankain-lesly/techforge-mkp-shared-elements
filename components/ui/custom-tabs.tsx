import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { ALL_VALUE, cn } from "@/@package/shared/lib/utils";
import {
  Feather,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import React, { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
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

export type CustomTabsRef = {
  scrollToIndex?: (index: number) => void;
}
export interface CustomTabsProps {
  tabs: TabItemProps[];
  className?: string;
  onTabPress?: (tab: TabItemProps, index: number) => void;
  allLabel?: string;
  showAllLabel?: boolean;
  fillTab?: boolean;
  activeIndex?: number;
  ref?: React.RefObject<CustomTabsRef | undefined>
}

export const CustomTabs = ({
  tabs = [],
  className,
  onTabPress,
  fillTab = false,
  ref,
  activeIndex: _activeIndex,
  allLabel = "All",
  showAllLabel = false,
}: CustomTabsProps) => {
  const [activeIndex, setActiveIndex] = useState(0);


  const topTabsRef = useRef<any>(null);

  // Sync Content when tapping a top tab
  const handleTabPress = useCallback((index: number) => {
    setActiveIndex(index);

    topTabsRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.5,
    });
  }, []);

  useEffect(() => {
    if (_activeIndex !== undefined) handleTabPress(_activeIndex)
  }, [_activeIndex])

  useImperativeHandle(ref, () => ({
    scrollToIndex: handleTabPress,
  }));

  const TABS = useMemo((): TabItemProps[] => {
    if (!showAllLabel) return tabs;
    return [{ value: ALL_VALUE, label: allLabel }, ...tabs];
  }, [allLabel, showAllLabel, tabs]);

  return (
    <View
      className={cn(
        "border-b border-b-border bg-background-secondary/20 w-full",
        className,
      )}>

      {fillTab ? (
        <View className="flex-row gap-2 px-5 w-full">
          {TABS.map((item, index) => {
            const isActive = activeIndex === index;
            return (
              <TabItem
                key={item.value}
                onPress={() => {
                  handleTabPress(index);
                  onTabPress?.(item, index);
                }}
                className="flex-1"
                isActive={isActive}
                item={item}
              />
            );
          })}
        </View>
      ) : (
        <FlatList
          ref={topTabsRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          data={TABS}
          keyExtractor={(item) => item.value}
          contentContainerStyle={{
            // paddingHorizontal: 16,
            gap: 4,
          }}
          renderItem={({ item, index }) => {
            const isActive = activeIndex === index;
            return (
              <TabItem onPress={() => {
                handleTabPress(index);
                onTabPress?.(item.value === ALL_VALUE ? ({ ...item, value: undefined as any }) : item, index);
              }}
                className="flex-1"
                isActive={isActive}
                item={item}
              />
              // <ThemeText>Test</ThemeText>
            );
          }}
        />
      )}
    </View>
  );
};


interface TabItemListProps {
  item: TabItemProps;
  onPress: () => void;
  isActive: boolean;
  className?: string;
}
const TabItem = ({ item, onPress, isActive, className }: TabItemListProps) => {
  const { colors } = useThemeColor();

  return (
    <View className={cn("relative", className)} style={{ marginBottom: -1 }}>
      <TouchableOpacity
        className="flex-row w-full_ items-center justify-center px-4 gap-2"
        style={{ height: 44 }}
        onPress={onPress}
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
  )
}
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
