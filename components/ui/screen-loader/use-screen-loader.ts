import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

/** Fallback duration (ms) used when durationMs is not provided and complete() is never called. */
export const DEFAULT_SCREEN_LOADER_DURATION = 1200;

export interface UseScreenLoaderOptions {
  /**
   * Auto-flip isReady after this many ms. Defaults to
   * DEFAULT_SCREEN_LOADER_DURATION. Pass null to disable the timer and finish
   * only via complete().
   */
  durationMs?: number | null;
  /** Re-run on every focus. Default true. */
  replayOnFocus?: boolean;
}

export interface ScreenLoaderState {
  /** True once the loader has finished; render screen content. */
  isReady: boolean;
  /** Increments on every run; pass to the loader to restart its artwork. */
  runId: number;
  /** Manually finish the loader (use when durationMs is null). */
  complete: () => void;
}

/** Contract every screen loader component should implement. */
export interface ScreenLoaderProps {
  runId: number;
}

export function useScreenLoader(
  options: UseScreenLoaderOptions = {},
): ScreenLoaderState {
  const { durationMs = DEFAULT_SCREEN_LOADER_DURATION, replayOnFocus = true } =
    options;

  const [isReady, setIsReady] = useState(false);
  const [runId, setRunId] = useState(0);
  const hasRunRef = useRef(false);

  const complete = useCallback(() => setIsReady(true), []);

  useFocusEffect(
    useCallback(() => {
      if (!replayOnFocus && hasRunRef.current) return;
      hasRunRef.current = true;

      setIsReady(false);
      setRunId((id) => id + 1);

      // Manual mode: caller drives completion via complete().
      if (durationMs == null) return;

      const timer = setTimeout(() => setIsReady(true), durationMs);
      return () => clearTimeout(timer);
    }, [durationMs, replayOnFocus]),
  );

  return { isReady, runId, complete };
}
