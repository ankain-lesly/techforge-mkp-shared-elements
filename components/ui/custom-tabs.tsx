import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { ALL_VALUE, cn } from "@/@package/shared/lib/utils";
import {
  Feather,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import React, { ReactNode, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Animated, FlatList, TouchableOpacity, View } from "react-native";
import { useThemeColor } from "../../hooks/useThemeColor";

export interface TabItemProps {
  featherIcon?: keyof typeof Feather.glyphMap;
  ioniconsIcon?: keyof typeof Ionicons.glyphMap;
  materialIcon?: keyof typeof MaterialIcons.glyphMap;
  materialCommunityIcon?: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: string;
  badge?: ReactNode;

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

  // Animation props (passed from SwipeableLayout or similar)
  scrollX?: Animated.Value;
  containerWidth?: number;
  activeColor?: string;
  inactiveColor?: string;

  // ClassName based styling
  activeTabClassName?: string;
  inactiveTabClassName?: string;
  indicatorClassName?: string;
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

  scrollX,
  containerWidth: _containerWidth,
  activeColor: _activeColor,
  inactiveColor: _inactiveColor,

  activeTabClassName,
  inactiveTabClassName,
  indicatorClassName,
}: CustomTabsProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const { colors } = useThemeColor();

  const activeColor = _activeColor || colors.primary;
  const inactiveColor = _inactiveColor || colors.foregroundMuted;

  // Track measured widths for scrollable tab mode
  const [tabWidths, setTabWidths] = useState<number[]>(
    new Array(tabs.length).fill(0)
  );
  const [containerWidth, setContainerWidth] = useState(_containerWidth || 0);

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
    if (_activeIndex !== undefined) handleTabPress(_activeIndex);
  }, [_activeIndex]);

  useImperativeHandle(ref, () => ({
    scrollToIndex: handleTabPress,
  }));

  const TABS = useMemo((): TabItemProps[] => {
    if (!showAllLabel) return tabs;
    return [{ value: ALL_VALUE, label: allLabel }, ...tabs];
  }, [allLabel, showAllLabel, tabs]);

  const handleTabLayout = useCallback(
    (index: number, width: number) => {
      setTabWidths((prev) => {
        const next = [...prev];
        next[index] = width;
        return next;
      });
    },
    []
  );

  const onLayout = useCallback((e: any) => {
    if (!_containerWidth) {
      setContainerWidth(e.nativeEvent.layout.width);
    }
  }, [_containerWidth]);

  const renderTabItem = (item: TabItemProps, index: number) => {
    const isActive = activeIndex === index;
    return (
      <TabItem
        key={item.value}
        index={index}
        onPress={() => {
          handleTabPress(index);
          onTabPress?.(item.value === ALL_VALUE ? ({ ...item, value: undefined as any }) : item, index);
        }}
        onLayout={handleTabLayout}
        className={fillTab ? "flex-1" : ""}
        isActive={isActive}
        item={item}
        scrollX={scrollX}
        containerWidth={containerWidth}
        tabsCount={TABS.length}
        activeColor={activeColor}
        inactiveColor={inactiveColor}
        activeTabClassName={activeTabClassName}
        inactiveTabClassName={inactiveTabClassName}
      />
    );
  };

  return (
    <View
      onLayout={onLayout}
      className={cn(
        "border-b border-b-border w-full relative",
        className,
      )}>

      {fillTab ? (
        <View className="flex-row px-5 w-full">
          {TABS.map((item, index) => renderTabItem(item, index))}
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
            // gap: 4,
          }}
          onScrollToIndexFailed={(info) => {
            setTimeout(() => {
              topTabsRef.current?.scrollToIndex({
                index: info.index,
                animated: true,
                viewPosition: 0.5
              });
            }, 100);
          }}
          renderItem={({ item, index }) => renderTabItem(item, index)}
        />
      )}

      {/* Advanced Animated Indicator */}
      {scrollX && containerWidth > 0 && (
        <Indicator
          tabs={TABS}
          scrollX={scrollX}
          containerWidth={containerWidth}
          activeColor={activeColor}
          className={indicatorClassName}
          fillTab={fillTab}
          tabWidths={tabWidths}
        />
      )}
    </View>
  );
};

// ─── Indicator ────────────────────────────────────────────────────────────

interface IndicatorProps {
  tabs: TabItemProps[];
  scrollX: Animated.Value;
  containerWidth: number;
  activeColor: string;
  className?: string;
  fillTab: boolean;
  tabWidths: number[];
}

const Indicator: React.FC<IndicatorProps> = ({
  tabs,
  scrollX,
  containerWidth,
  activeColor,
  className,
  fillTab,
  tabWidths,
}) => {
  if (containerWidth <= 0 || (!fillTab && tabWidths.some((w) => w === 0))) {
    return null;
  }

  const tabWidth = containerWidth / tabs.length;

  const translateX = scrollX.interpolate({
    inputRange: tabs.map((_, i) => i * containerWidth),
    outputRange: !fillTab
      ? tabWidths.map((_, i) =>
        tabWidths.slice(0, i).reduce((acc, w) => acc + w, 0)
      )
      : tabs.map((_, i) => i * tabWidth),
    extrapolate: "clamp",
  });

  const width = !fillTab
    ? scrollX.interpolate({
      inputRange: tabs.map((_, i) => i * containerWidth),
      outputRange: tabWidths,
      extrapolate: "clamp",
    })
    : tabWidth;

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          bottom: 0,
          left: 0,
          height: 2.5,
          borderRadius: 99,
          backgroundColor: activeColor,
        },
        fillTab ? { width: tabWidth } : { width },
        { transform: [{ translateX }] },
      ]}
      className={cn(className)}
    />
  );
};

// ─── Tab Item ────────────────────────────────────────────────────────────

interface TabItemListProps {
  item: TabItemProps;
  index: number;
  onPress: () => void;
  onLayout: (index: number, width: number) => void;
  isActive: boolean;
  className?: string;

  scrollX?: Animated.Value;
  containerWidth?: number;
  tabsCount?: number;
  activeColor?: string;
  inactiveColor?: string;
  activeTabClassName?: string;
  inactiveTabClassName?: string;
}

const TabItem = ({
  item,
  index,
  onPress,
  onLayout,
  isActive,
  className,
  scrollX,
  containerWidth,
  activeColor,
  inactiveColor,
  activeTabClassName,
  inactiveTabClassName
}: TabItemListProps) => {
  const { colors } = useThemeColor();

  const renderTabIcon = () => {
    const iconProps = {
      size: 16,
      color: isActive ? (activeColor || colors.primary) : (inactiveColor || colors.foregroundMuted),
    };

    if (item.featherIcon) return <Feather name={item.featherIcon} {...iconProps} />;
    if (item.ioniconsIcon) return <Ionicons name={item.ioniconsIcon} {...iconProps} />;
    if (item.materialIcon) return <MaterialIcons name={item.materialIcon} {...iconProps} />;
    if (item.materialCommunityIcon) return <MaterialCommunityIcons name={item.materialCommunityIcon} {...iconProps} />;
    return null;
  };

  // Animation for label color and weight
  const labelStyle = useMemo(() => {
    if (!scrollX || !containerWidth) return null;

    const inputRange = [
      (index - 1) * containerWidth,
      index * containerWidth,
      (index + 1) * containerWidth,
    ];

    const color = scrollX.interpolate({
      inputRange,
      outputRange: [
        inactiveColor || colors.foregroundMuted,
        activeColor || colors.primary,
        inactiveColor || colors.foregroundMuted,
      ],
      extrapolate: "clamp",
    });

    return { color };
  }, [scrollX, containerWidth, index, activeColor, inactiveColor, colors]);

  return (
    <View className={cn("relative", className)} style={{ marginBottom: -1 }}>
      <TouchableOpacity
        className="flex-row items-center justify-center px-4 gap-2"
        style={{ height: 44 }}
        onPress={onPress}
        onLayout={(e) => onLayout(index, e.nativeEvent.layout.width)}
        accessibilityRole="button"
        accessibilityLabel={`Filter by ${item.label}`}>
        {renderTabIcon()}
        <View className="flex-row items-center gap-1.5">
          {scrollX ? (
            <Animated.Text
              style={[
                { fontSize: 14, fontWeight: "600" },
                labelStyle,
              ]}
              className={cn(isActive ? activeTabClassName : inactiveTabClassName)}
              numberOfLines={1}
            >
              {item.label}
            </Animated.Text>
          ) : (
            <ThemeText
              className={cn(
                "text-sm font-semibold",
                isActive ? (activeTabClassName || "text-primary") : (inactiveTabClassName || "text-foreground-muted")
              )}>
              {item.label}
            </ThemeText>
          )}

          {item.badge !== undefined && (
            React.isValidElement(item.badge) ? (
              item.badge
            ) : (
              <View
                className={cn(
                  "min-w-[18px] h-[18px] rounded-full items-center justify-center px-1",
                  isActive ? "bg-primary" : "bg-foreground-muted/20"
                )}
              >
                <ThemeText
                  className={cn(
                    "text-[10px] font-bold",
                    isActive ? "text-white" : "text-foreground-muted"
                  )}
                  style={{ lineHeight: 14 }}
                >
                  {item.badge?.toString()}
                </ThemeText>
              </View>
            )
          )}
        </View>
      </TouchableOpacity>
      {!scrollX && isActive && (
        <View
          className={`absolute h-1 left-0 right-0 bottom-0 w-full border-b rounded-t-2xl bg-primary`}
        />
      )}
    </View>
  );
}