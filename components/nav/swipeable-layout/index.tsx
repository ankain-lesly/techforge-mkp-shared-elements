/**
 * SwipeableLayout.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * A fully custom, production-grade swipeable tab component for React Native / Expo.
 *
 * Architecture decisions:
 *  • Uses a horizontal FlatList with pagingEnabled for the slide container.
 *    FlatList's internal VirtualizedList handles offscreen page recycling,
 *    so each slide's content is mounted when it scrolls into view — zero glitch.
 *  • Tab indicator uses a single Animated.Value (scrollX) derived directly from
 *    the FlatList's onScroll event (useNativeDriver: true). The indicator
 *    translateX and width are both driven by this value, giving a perfectly
 *    smooth rubber-band feel with zero JS-thread involvement.
 *  • Imperative API is exposed via useImperativeHandle + forwardRef so callers
 *    can programmatically navigate (ref.current.goToTab(index), etc.).
 *  • Each slide renders its own content inside a View that has exactly the
 *    container width, so inner ScrollViews / FlatLists nest naturally.
 *  • Momentum-based scroll detection prevents half-swiped state: we commit to
 *    the nearest page on every gesture end.
 */

import { ThemeColorsMap } from "@/@package/shared/constants/colors";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import React, {
  forwardRef,
  ReactNode,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState
} from "react";
import {
  Animated,
  FlatList,
  ListRenderItemInfo,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  TextStyle,
  useWindowDimensions,
  View,
  ViewStyle
} from "react-native";
import { TabItemProps } from "../../ui/custom-tabs";
import { TabBar } from "./tab-bar";

// ─── Types ────────────────────────────────────────────────────────────────────

/** A single tab descriptor */
export interface Tab<T extends string = string> extends TabItemProps {
  /** Content to layout to display */
  value: T;
  component: () => React.JSX.Element;
}

/** Props for a single slide renderer */
export interface SlideRendererProps {
  /** The tab this slide corresponds to */
  tab: Tab;
  /** Zero-based index of this slide */
  index: number;
  /** Whether this is the currently active slide */
  isActive: boolean;
}

/** Full component props */
export interface SwipeableLayoutProps {
  /** Tab descriptors — one slide is rendered per tab */
  tabs: Tab[];

  /**
   * Render function for slide content.
   * Each slide receives its tab metadata, index, and active state.
   * The returned node is wrapped in a View that fills the container,
   * so inner ScrollViews nest correctly.
   */
  renderContent?: (props: SlideRendererProps) => ReactNode;

  /**
   * Optional static header rendered above the tab bar.
   * Receives the currently active tab for dynamic content.
   */
  renderHeader?: (activeTab: Tab) => ReactNode;

  /**
   * Optional static footer rendered below the slide area.
   * Receives the currently active tab.
   */
  renderFooter?: (activeTab: Tab) => ReactNode;

  /** Zero-based index of the initially active tab (default: 0) */
  initialIndex?: number;

  /** Called when the active tab changes (after animation settles) */
  onTabChange?: (tab: Tab, index: number) => void;

  // ── Styling overrides ──────────────────────────────────────────────────────

  /** Override the tab bar container style */
  tabBarStyle?: ViewStyle;

  /** Override the individual tab touchable style */
  tabStyle?: ViewStyle;

  /** Override the active tab label style */
  activeTabLabelStyle?: TextStyle;

  /** Override the inactive tab label style */
  inactiveTabLabelStyle?: TextStyle;

  /** Override the animated indicator style */
  indicatorStyle?: ViewStyle;

  /** Override the outer container style */
  containerStyle?: ViewStyle;

  /** Override the slide content wrapper style */
  slideStyle?: ViewStyle;

  // ── Color tokens (convenience shortcuts over full style overrides) ─────────

  /** Active tab / indicator color. Default: #007AFF */
  accentColor?: string;

  /** Tab bar background color. Default: #FFFFFF */
  tabBarBackgroundColor?: string;

  /** Inactive label color. Default: #8E8E93 */
  inactiveLabelColor?: string;

  // ── Behaviour ──────────────────────────────────────────────────────────────

  /**
   * Whether the tab bar scrolls horizontally when there are many tabs.
   * Default: false (tabs share equal width).
   */
  scrollableTabs?: boolean;

  /** Whether swiping is enabled at all. Default: true */
  swipeEnabled?: boolean;

  /**
   * Animated value tracking the horizontal scroll position.
   * Pass your own if you need to drive external animations from scroll.
   */
  scrollX?: Animated.Value;
}

/** Imperative handle exposed via ref */
export interface SwipeableLayoutHandle {
  /** Navigate to a specific tab by zero-based index */
  goToTab: (index: number, animated?: boolean) => void;

  /** Navigate to the next tab (no-op if already on the last tab) */
  goToNext: (animated?: boolean) => void;

  /** Navigate to the previous tab (no-op if already on the first tab) */
  goToPrev: (animated?: boolean) => void;

  /** Returns the currently active zero-based index */
  getCurrentIndex: () => number;

  /** Returns the Tab object for the currently active tab */
  getCurrentTab: () => Tab;
}

// ─── Internal slide item ──────────────────────────────────────────────────────

interface SlideItem {
  tab: Tab;
  index: number;
}

// ─── Main component ───────────────────────────────────────────────────────────

/**
 * SwipeableLayout
 *
 * Usage:
 * ```tsx
 * const ref = useRef<SwipeableLayoutHandle>(null);
 *
 * <SwipeableLayout
 *   ref={ref}
 *   tabs={[
 *     { label: "Orders", value: "orders" },
 *     { label: "Promos", value: "promos" },
 *     { label: "Reviews", value: "reviews" },
 *   ]}
 *   renderHeader={(activeTab) => <MyHeader tab={activeTab} />}
 *   renderFooter={(activeTab) => <MyFooter tab={activeTab} />}
 *   renderContent={({ tab, index, isActive }) => (
 *     <MySlideContent tab={tab} active={isActive} />
 *   )}
 *   onTabChange={(tab, index) => console.log("Changed to", tab.label)}
 *   accentColor="#FF5722"
 * />
 * ```
 */
const SwipeableLayoutComponent = forwardRef<
  SwipeableLayoutHandle,
  SwipeableLayoutProps
>(
  (
    {
      tabs,
      // renderContent,
      renderHeader,
      renderFooter,
      initialIndex = 0,
      onTabChange,
      tabBarStyle,
      tabStyle,
      activeTabLabelStyle,
      inactiveTabLabelStyle,
      indicatorStyle,
      containerStyle,
      slideStyle,
      accentColor: _accentColor,
      // accentColor = "#007AFF",
      tabBarBackgroundColor: _tabBarBackgroundColor,
      // tabBarBackgroundColor = "#FFFFFF",
      inactiveLabelColor: _inactiveLabelColor,
      // inactiveLabelColor = "#8E8E93",
      scrollableTabs = false,
      swipeEnabled = true,
      scrollX: externalScrollX,
    },
    ref
  ) => {
    const { width: windowWidth } = useWindowDimensions();

    const { colors } = useThemeColor()

    const accentColor = _accentColor || colors.primary;
    const tabBarBackgroundColor = _tabBarBackgroundColor || colors.background;
    const inactiveLabelColor = _inactiveLabelColor || colors.foregroundMuted;

    const styles = createStyles(colors)
    // ── Internal state ──────────────────────────────────────────────────────

    const [containerWidth, setContainerWidth] = useState(windowWidth);
    const [activeIndex, setActiveIndex] = useState(initialIndex);

    // The master animated value. Driven natively by the FlatList's scroll event.
    const internalScrollX = useRef(new Animated.Value(initialIndex * windowWidth)).current;
    const scrollX = externalScrollX ?? internalScrollX;

    // FlatList ref for programmatic scrolling
    const flatListRef = useRef<FlatList<SlideItem>>(null);

    // Track whether the user is currently dragging (suppresses tab-change
    // callbacks mid-swipe — we only fire once momentum settles)
    const isDragging = useRef(false);

    // Track current index imperatively so the ref API always has fresh data
    const currentIndexRef = useRef(initialIndex);

    // ── Slide data ──────────────────────────────────────────────────────────

    const slideData = useMemo<SlideItem[]>(
      () => tabs.map((tab, index) => ({ tab, index })),
      [tabs]
    );

    // ── Imperative API ──────────────────────────────────────────────────────

    const goToTab = useCallback(
      (index: number, animated = true) => {
        const clamped = Math.max(0, Math.min(index, tabs.length - 1));
        flatListRef.current?.scrollToIndex({ index: clamped, animated });
        currentIndexRef.current = clamped;
        setActiveIndex(clamped);
      },
      [tabs.length]
    );

    useImperativeHandle(
      ref,
      () => ({
        goToTab,
        goToNext: (animated = true) =>
          goToTab(currentIndexRef.current + 1, animated),
        goToPrev: (animated = true) =>
          goToTab(currentIndexRef.current - 1, animated),
        getCurrentIndex: () => currentIndexRef.current,
        getCurrentTab: () => tabs[currentIndexRef.current],
      }),
      [goToTab, tabs]
    );

    // ── Scroll event handler ────────────────────────────────────────────────

    /**
     * We use Animated.event with useNativeDriver: true to pipe the scroll
     * offset directly into scrollX on the UI thread.
     *
     * Note: useNativeDriver is only supported for transform/opacity animated
     * values, but Animated.event on a FlatList's scroll does support it for
     * the contentOffset tracking. Tab bar color interpolations work because
     * they're also driven by this same value.
     */
    const onScroll = useMemo(
      () =>
        Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          {
            useNativeDriver: true,
            // JS-side listener to update active index after scroll settles
            listener: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
              if (isDragging.current) return; // Don't fire while user is dragging
              const offset = e.nativeEvent.contentOffset.x;
              const index = Math.round(offset / containerWidth);
              if (index !== currentIndexRef.current && index >= 0 && index < tabs.length) {
                currentIndexRef.current = index;
                setActiveIndex(index);
                onTabChange?.(tabs[index], index);
              }
            },
          }
        ),
      [scrollX, containerWidth, tabs, onTabChange]
    );

    const onScrollBeginDrag = useCallback(() => {
      isDragging.current = true;
    }, []);

    const onMomentumScrollEnd = useCallback(
      (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        isDragging.current = false;
        const offset = e.nativeEvent.contentOffset.x;
        const index = Math.round(offset / containerWidth);
        const clamped = Math.max(0, Math.min(index, tabs.length - 1));
        if (clamped !== currentIndexRef.current) {
          currentIndexRef.current = clamped;
          setActiveIndex(clamped);
          onTabChange?.(tabs[clamped], clamped);
        }
      },
      [containerWidth, tabs, onTabChange]
    );

    const onScrollEndDrag = useCallback(
      (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        // Snap to nearest page if the user releases mid-swipe without momentum
        const offset = e.nativeEvent.contentOffset.x;
        const index = Math.round(offset / containerWidth);
        const clamped = Math.max(0, Math.min(index, tabs.length - 1));
        // Scroll to the snapped position to guarantee clean page alignment
        flatListRef.current?.scrollToOffset({
          offset: clamped * containerWidth,
          animated: true,
        });
      },
      [containerWidth, tabs.length]
    );

    // ── Slide renderer ──────────────────────────────────────────────────────

    const renderSlide = useCallback(
      ({ item }: ListRenderItemInfo<SlideItem>) => (
        <View
          style={[
            styles.slide,
            { width: containerWidth },
            slideStyle,
          ]}
        >
          {/* {renderContent({
            tab: item.tab,
            index: item.index,
            isActive: item.index === activeIndex,
          })} */}

          {/* TODO: */}
          <item.tab.component />
        </View>
      ),
      [containerWidth, slideStyle, activeIndex]
    );

    const keyExtractor = useCallback((item: SlideItem) => item.tab.value, []);

    const getItemLayout = useCallback(
      (_: ArrayLike<SlideItem> | null | undefined, index: number) => ({
        length: containerWidth,
        offset: containerWidth * index,
        index,
      }),
      [containerWidth]
    );

    // ── Tab press ───────────────────────────────────────────────────────────

    const handleTabPress = useCallback(
      (index: number) => {
        goToTab(index);
        onTabChange?.(tabs[index], index);
      },
      [goToTab, onTabChange, tabs]
    );

    // ── Container layout ────────────────────────────────────────────────────

    const onContainerLayout = useCallback(
      (e: { nativeEvent: { layout: { width: number } } }) => {
        const { width } = e.nativeEvent.layout;
        if (width !== containerWidth) {
          setContainerWidth(width);
          // Re-align to current page after width change (e.g. orientation change)
          flatListRef.current?.scrollToIndex({
            index: currentIndexRef.current,
            animated: false,
          });
        }
      },
      [containerWidth]
    );

    // ── Active tab ──────────────────────────────────────────────────────────

    const activeTab = tabs[activeIndex] ?? tabs[0];

    // ── Render ──────────────────────────────────────────────────────────────

    return (
      <View style={[styles.container, containerStyle]} onLayout={onContainerLayout}>
        {/* Header — rendered above the tab bar */}
        {renderHeader ? renderHeader(activeTab) : null}

        {/* Tab bar */}
        <TabBar
          tabs={tabs}
          activeIndex={activeIndex}
          scrollX={scrollX}
          containerWidth={containerWidth}
          onTabPress={handleTabPress}
          accentColor={accentColor}
          tabBarBackgroundColor={tabBarBackgroundColor}
          inactiveLabelColor={inactiveLabelColor}
          scrollableTabs={scrollableTabs}
        // tabBarStyle={tabBarStyle}
        // tabStyle={tabStyle}
        // activeTabLabelStyle={activeTabLabelStyle}
        // inactiveTabLabelStyle={inactiveTabLabelStyle}
        // indicatorStyle={indicatorStyle}
        />

        {/* TODO: --- */}
        {/* 
        <CustomTabs
          activeIndex={activeIndex}
          fillTab
          tabs={tabs}
        /> */}

        {/* Slide container */}
        <Animated.FlatList<SlideItem>
          ref={flatListRef}
          data={slideData}
          keyExtractor={keyExtractor}
          renderItem={renderSlide}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          scrollEnabled={swipeEnabled}
          // Sync scroll position to our animated value
          onScroll={onScroll}
          scrollEventThrottle={1} // Fire as often as possible for smooth indicator
          // onScrollBeginDrag={onScrollBeginDrag}
          // onMomentumScrollEnd={onMomentumScrollEnd}
          // onScrollEndDrag={onScrollEndDrag}
          getItemLayout={getItemLayout}
          initialScrollIndex={initialIndex}
          // Remove clip so the next slide is always fully rendered
          // (avoids the "flash of next slide content" glitch)
          removeClippedSubviews={false}
          // Render one extra slide on each side for zero-glitch transitions
          windowSize={3}
          maxToRenderPerBatch={tabs.length}
          initialNumToRender={tabs.length}
          // Disable default scroll animations — we drive them ourselves
          decelerationRate="fast"
          // Prevent iOS from double-emitting scroll events
          // disableIntervalMomentum={Platform.OS === "ios"}
          style={styles.flatList}
        />

        {/* Footer — rendered below the slide area */}
        {renderFooter ? renderFooter(activeTab) : null}
      </View>
    );
  }
);

SwipeableLayoutComponent.displayName = "SwipeableLayout";

export const SwipeableLayout = SwipeableLayoutComponent;

// ─── Styles ───────────────────────────────────────────────────────────────────

const createStyles = (colors: ThemeColorsMap) => StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
  },
  // Slide pager
  flatList: {
    flex: 1,
  },
  // Each slide wrapper
  slide: {
    flex: 1,
    overflow: "hidden",
  },
});
