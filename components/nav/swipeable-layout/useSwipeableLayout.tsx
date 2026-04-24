
/**
 * #####################################
 */

/**
 * useSwipeableLayout.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Optional convenience hook for managing SwipeableLayout state externally.
 *
 * Useful when you need to:
 *  - Derive UI outside the component from the active tab (e.g. a custom header)
 *  - Coordinate multiple SwipeableLayout instances
 *  - Drive external animations from the scroll position
 */


import React, {
  useCallback,
  useRef,
  useState
} from "react";
import {
  Animated
} from "react-native";
import { SwipeableLayoutHandle, Tab } from ".";


export interface UseSwipeableLayoutOptions {
  tabs: Tab[];
  initialIndex?: number;
}

export interface UseSwipeableLayoutReturn {
  /** Ref to pass to the SwipeableLayout component */
  tabsRef: React.RefObject<SwipeableLayoutHandle | null>;

  /** Currently active tab object */
  activeTab: Tab;

  /** Currently active zero-based index */
  activeIndex: number;

  /** Animated.Value tracking the horizontal scroll offset */
  scrollX: Animated.Value;

  /** Navigate to a tab by index */
  goToTab: (index: number, animated?: boolean) => void;

  /** Navigate to next tab */
  goToNext: (animated?: boolean) => void;

  /** Navigate to previous tab */
  goToPrev: (animated?: boolean) => void;

  /** Whether there is a next tab */
  hasNext: boolean;

  /** Whether there is a previous tab */
  hasPrev: boolean;

  /** onTabChange handler — pass this to SwipeableLayout */
  onTabChange: (tab: Tab, index: number) => void;
}

export function useSwipeableLayout({
  tabs,
  initialIndex = 0,
}: UseSwipeableLayoutOptions): UseSwipeableLayoutReturn {
  const tabsRef = useRef<SwipeableLayoutHandle>(null);
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  // Width of the container — set externally if needed, or leave at 1 if only
  // using this hook for tab navigation rather than scroll interpolation.
  const scrollX = useRef(new Animated.Value(0)).current;

  const onTabChange = useCallback((tab: Tab, index: number) => {
    setActiveIndex(index);
  }, []);

  const goToTab = useCallback((index: number, animated = true) => {
    tabsRef.current?.goToTab(index, animated);
    setActiveIndex(index);
  }, []);

  const goToNext = useCallback(
    (animated = true) => {
      const next = Math.min(activeIndex + 1, tabs.length - 1);
      goToTab(next, animated);
    },
    [activeIndex, tabs.length, goToTab]
  );

  const goToPrev = useCallback(
    (animated = true) => {
      const prev = Math.max(activeIndex - 1, 0);
      goToTab(prev, animated);
    },
    [activeIndex, goToTab]
  );

  const hasNext = activeIndex < tabs.length - 1;
  const hasPrev = activeIndex > 0;
  const activeTab = tabs[activeIndex] ?? tabs[0];

  return {
    tabsRef,
    activeTab,
    activeIndex,
    scrollX,
    goToTab,
    goToNext,
    goToPrev,
    hasNext,
    hasPrev,
    onTabChange,
  };
}
