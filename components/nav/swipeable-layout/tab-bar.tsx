

import { ThemeColorsMap } from "@/@package/shared/constants/colors";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import React, {
  useCallback,
  useState
} from "react";
import {
  Animated,
  ScrollView,
  StyleSheet,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle
} from "react-native";
import { Tab } from ".";


// ─── Indicator bar ────────────────────────────────────────────────────────────

interface IndicatorProps {
  tabs: Tab[];
  scrollX: Animated.Value;
  containerWidth: number;
  accentColor: string;
  style?: ViewStyle;
  scrollableTabs: boolean;
  tabWidths: number[];
}

/**
 * Renders the animated underline indicator.
 * Position and width are interpolated from scrollX so the indicator
 * smoothly stretches between adjacent tabs as the user swipes.
 */
const Indicator: React.FC<IndicatorProps> = ({
  tabs,
  scrollX,
  containerWidth,
  accentColor,
  style,
  scrollableTabs,
  tabWidths,
}) => {
  // For equal-width tabs, each tab takes containerWidth / tabs.length
  const tabWidth = containerWidth / tabs.length;
  const styles = createStyles(useThemeColor().colors)

  const translateX = scrollX.interpolate({
    inputRange: tabs.map((_, i) => i * containerWidth),
    outputRange: scrollableTabs
      ? tabWidths.map((_, i) =>
        tabWidths.slice(0, i).reduce((acc, w) => acc + w, 0)
      )
      : tabs.map((_, i) => i * tabWidth),
    extrapolate: "clamp",
  });

  const width = scrollableTabs
    ? scrollX.interpolate({
      inputRange: tabs.map((_, i) => i * containerWidth),
      outputRange: tabWidths,
      extrapolate: "clamp",
    })
    : tabWidth;

  return (
    <Animated.View
      style={[
        styles.indicator,
        { backgroundColor: accentColor },
        scrollableTabs ? { width } : { width: tabWidth },
        { transform: [{ translateX }] },
        style,
      ]}
    />
  );
};

// ─── Tab bar ──────────────────────────────────────────────────────────────────

interface TabBarProps {
  tabs: Tab[];
  activeIndex: number;
  scrollX: Animated.Value;
  containerWidth: number;
  onTabPress: (index: number) => void;
  accentColor: string;
  tabBarBackgroundColor: string;
  inactiveLabelColor: string;
  scrollableTabs: boolean;
  tabBarStyle?: ViewStyle;
  tabStyle?: ViewStyle;
  activeTabLabelStyle?: TextStyle;
  inactiveTabLabelStyle?: TextStyle;
  indicatorStyle?: ViewStyle;
  onTabLayout?: (index: number, width: number) => void;
}

export const TabBar: React.FC<TabBarProps> = ({
  tabs,
  activeIndex,
  scrollX,
  containerWidth,
  onTabPress,
  accentColor,
  tabBarBackgroundColor,
  inactiveLabelColor,
  scrollableTabs,
  tabBarStyle,
  tabStyle,
  activeTabLabelStyle,
  inactiveTabLabelStyle,
  indicatorStyle,
  onTabLayout,
}) => {
  // Track measured widths for scrollable tab mode
  const [tabWidths, setTabWidths] = useState<number[]>(
    new Array(tabs.length).fill(0)
  );
  const styles = createStyles(useThemeColor().colors)

  const handleTabLayout = useCallback(
    (index: number, width: number) => {
      setTabWidths((prev) => {
        const next = [...prev];
        next[index] = width;
        return next;
      });
      onTabLayout?.(index, width);
    },
    [onTabLayout]
  );

  const tabBarContent = (
    <>
      {tabs.map((tab, index) => {
        // Animate label color between active and inactive as user swipes
        const inputRange = tabs.map((_, i) => i * containerWidth);
        const color = scrollX.interpolate({
          inputRange,
          outputRange: tabs.map((_, i) =>
            i === index ? accentColor : inactiveLabelColor
          ),
          extrapolate: "clamp",
        });

        const fontWeight = scrollX.interpolate({
          inputRange,
          outputRange: tabs.map((_, i) => (i === index ? "700" : "500")),
          extrapolate: "clamp",
        }) as unknown as TextStyle["fontWeight"];

        return (
          <TouchableOpacity
            key={tab.value}
            onPress={() => onTabPress(index)}
            activeOpacity={0.75}
            onLayout={(e) => handleTabLayout(index, e.nativeEvent.layout.width)}
            style={[
              styles.tab,
              !scrollableTabs && { flex: 1 },
              tabStyle,
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeIndex === index }}
            accessibilityLabel={tab.label}
          >
            <Animated.Text
              style={[
                styles.tabLabel,
                { color },
                activeIndex === index
                  ? [styles.activeTabLabel, activeTabLabelStyle]
                  : [styles.inactiveTabLabel, inactiveTabLabelStyle],
              ]}
              numberOfLines={1}
            >
              {tab.label}
            </Animated.Text>
          </TouchableOpacity>
        );
      })}

      {/* Indicator sits at the bottom of the tab bar */}
      <Indicator
        tabs={tabs}
        scrollX={scrollX}
        containerWidth={containerWidth}
        accentColor={accentColor}
        style={indicatorStyle}
        scrollableTabs={scrollableTabs}
        tabWidths={tabWidths}
      />
    </>
  );

  if (scrollableTabs) {
    return (
      <View
        style={[
          styles.tabBar,
          { backgroundColor: tabBarBackgroundColor },
          tabBarStyle,
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          bounces={false}
          contentContainerStyle={styles.scrollableTabBarContent}
        >
          {tabBarContent}
        </ScrollView>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.tabBar,
        { backgroundColor: tabBarBackgroundColor },
        tabBarStyle,
      ]}
    >
      {tabBarContent}
    </View>
  );
};


const createStyles = (colors: ThemeColorsMap) => StyleSheet.create({
  // Tab bar
  tabBar: {
    flexDirection: "row",
    position: "relative",
    // Subtle bottom border behind the indicator
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(0,0,0,0.08)",
  },
  scrollableTabBarContent: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  // Individual tab
  tab: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    minWidth: 72,
  },
  tabLabel: {
    fontSize: 14,
    letterSpacing: -0.1,
  },
  activeTabLabel: {
    fontWeight: "700",
  },
  inactiveTabLabel: {
    fontWeight: "500",
  },
  // Sliding indicator
  indicator: {
    position: "absolute",
    bottom: 0,
    left: 0,
    height: 2.5,
    borderRadius: 99,
  },

})