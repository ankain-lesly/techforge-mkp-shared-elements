import { Badge } from "@/@package/shared/components/badge";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn, getTimeAgo } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { StatusConfigItem } from "../../lib/order-utils";
import { RenderIcon, RenderIconProps } from "./render-icon";

export interface TimelineStepProps extends Omit<
  RenderIconProps,
  "color" | "size"
> {
  index: number;
  isLast: boolean;
  isCompleted: boolean;
  isCurrent: boolean;
  isNext: boolean;
  label?: string;
  description?: string;
  timestamp?: string;
  notes?: string;
  historyEntries?: HistoryItem[];
  renderIcon?: () => React.ReactNode;
  renderContent?: React.ReactNode;
}

export const TimelineContainer = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => <View className={cn("w-full", className)}>{children}</View>;

export const TimelineStep = ({
  index,
  isLast,
  isCompleted,
  isCurrent,
  isNext,
  label,
  description,
  historyEntries,
  timestamp,
  notes,
  renderIcon,
  renderContent,
  ...iconProps
}: TimelineStepProps) => {
  const { colors } = useThemeColor();

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 100).springify()}
      className="flex-row items-start gap-4 pb-6 relative">
      {/* Progress Indicator Line */}
      {!isLast && (
        <View
          className={cn(
            "absolute left-6 top-12 bottom-0 w-0.5",
            isCompleted ? "bg-primary" : "bg-foreground/10",
          )}
        />
      )}

      {/* Icon Container */}
      <View
        className={cn(
          "shrink-0 z-10 flex items-center justify-center size-12 rounded-full border-2",
          isCompleted || isCurrent
            ? "bg-primary border-primary shadow-lg shadow-primary/30"
            : isNext
              ? "bg-background-primary border-primary"
              : "bg-background-primary border-foreground/10",
        )}>
        {isNext && !isCompleted ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : isCompleted && !isCurrent ? (
          <Feather name="check" size={20} color="white" />
        ) : renderIcon ? (
          renderIcon()
        ) : (
          <RenderIcon {...iconProps} color="white" />
        )}
      </View>

      {/* Content Container */}
      <View className="flex-1 pt-1">
        <View className="flex-row items-center justify-between">
          <ThemeText
            className={cn(
              "font-bold text-base",
              isCompleted && "text-foreground",
              isNext && "text-primary",
              !isCompleted && !isNext && "text-foreground-muted",
            )}>
            {label}
          </ThemeText>
          {timestamp && (
            <View className="bg-foreground/5 px-2 py-1 rounded-full">
              <ThemeText className="text-[10px] text-foreground-muted">
                {timestamp}
              </ThemeText>
            </View>
          )}
        </View>

        <ThemeText
          className={cn(
            "leading-4 font-medium text-sm opacity-80",
            isNext ? "text-primary" : "text-foreground-muted",
          )}>
          {isNext && !isCompleted ? "In progress..." : description}
        </ThemeText>

        {historyEntries && historyEntries.length > 0 && (
          <View className="gap-2 mt-2">
            {historyEntries.map((item, idx) => {
              if (!item.note && !item.notes) return null;
              const isIssue = (item as any).isIssue;
              return (
                <View
                  key={idx}
                  className={cn(
                    "px-3 py-2 rounded-lg",
                    isIssue ? "bg-destructive/10" : "bg-foreground/5",
                  )}>
                  <ThemeText
                    className={cn(
                      "text-[10px]",
                      isIssue ? "text-destructive" : "text-foreground-muted",
                    )}>
                    {item.timestamp
                      ? new Date(item.timestamp).toLocaleString()
                      : ""}
                  </ThemeText>
                  <ThemeText
                    className={cn(
                      "text-xs mt-1 italic",
                      isIssue
                        ? "text-destructive font-medium"
                        : "text-foreground",
                    )}>
                    {item.note || item.notes}
                  </ThemeText>
                </View>
              );
            })}
          </View>
        )}

        {!historyEntries && notes && (
          <View className="bg-foreground/5 mt-2 p-3 rounded-xl border border-foreground/5">
            <ThemeText className="text-xs italic text-foreground-muted leading-4">
              {notes}
            </ThemeText>
          </View>
        )}

        {isCompleted && renderContent}
        {/* {renderContent} */}
      </View>
    </Animated.View>
  );
};

export const TimelineHeader = ({
  title,
  subtitle,
  progress,
  badgeLabel,
  badgeIcon,
}: {
  title: string;
  subtitle: string;
  progress: number;
  badgeLabel?: string;
  badgeIcon?: keyof typeof Feather.glyphMap;
}) => {
  const { colors } = useThemeColor();
  return (
    <View className="mb-8">
      <View className="flex-row justify-between items-start mb-4">
        <View className="flex-1">
          <View className="flex-row items-center justify-between gap-2 mb-1">
            <ThemeText className="text-lg font-bold text-foreground fx__nt-raleway-bold">
              {title}
            </ThemeText>
            {badgeLabel && (
              <Badge
                variant="outline"
                className="bg-primary/10 border-primary/20 gap-1"
                textClassName="text-primary font-bold">
                {badgeIcon && (
                  <Feather name={badgeIcon} size={12} color={colors.primary} />
                )}
                <ThemeText className="text-xs font-bold text-primary">
                  {badgeLabel}
                </ThemeText>
              </Badge>
            )}
          </View>
          <ThemeText className="text-sm text-foreground-muted">
            {subtitle} {progress}% Complete
          </ThemeText>
        </View>
      </View>

      {/* Progress Bar */}
      <View className="w-full bg-foreground/10 rounded-full h-2">
        <Animated.View
          className="h-2 rounded-full bg-primary"
          style={{ width: `${progress}%` }}
        />
      </View>
    </View>
  );
};

export const TimelineCompletedIcon = () => {
  const checkScale = useSharedValue(0);
  const fireScale = useSharedValue(0.8);

  useEffect(() => {
    checkScale.value = withSpring(1, { damping: 12 });
    fireScale.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 800 }),
        withTiming(0.8, { duration: 800 }),
      ),
      -1,
      true,
    );
  }, [checkScale, fireScale]);

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const fireStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fireScale.value }],
  }));

  return (
    <View className="relative items-center justify-center">
      <Animated.View style={checkStyle}>
        <Feather name="check-circle" size={20} color="white" />
      </Animated.View>
      <Animated.View
        style={[fireStyle, { position: "absolute", top: -14, right: -14 }]}>
        <ThemeText className="text-xl">🔥</ThemeText>
      </Animated.View>
    </View>
  );
};

export type StatusItemConfig = StatusConfigItem;

export interface HistoryItem {
  status: string;
  timestamp?: string;
  note?: string;
  notes?: string;
}

export interface StatusTrackerProps<T extends string = string> {
  title: string;
  subtitle: string;
  currentStatus: T;
  flow: T[];
  statusConfigs: Record<T, StatusItemConfig>;
  history?: HistoryItem[];
  previousStepsCount?: number;
  progress?: number;
  showHeader?: boolean;
  renderIcon?: (
    status: T,
    isCompleted: boolean,
    isCurrent: boolean,
  ) => React.ReactNode | null;
  renderContent?: (
    status: T,
    isCompleted?: boolean,
    isCurrent?: boolean,
  ) => React.ReactNode | null;
  children?: React.ReactNode;
}

export const StatusTracker = <T extends string = string>({
  title,
  subtitle,
  currentStatus,
  flow,
  statusConfigs,
  history,
  previousStepsCount,
  progress = 0,
  renderIcon,
  renderContent,
  showHeader = false,
  children,
}: StatusTrackerProps<T>) => {
  const currentStepIndex = flow.findIndex((s) => s === currentStatus);

  const getVisibleSteps = () => {
    if (currentStepIndex === -1) return flow.slice(0, 3);

    // Full History Mode: Show all history + current step
    if (previousStepsCount === undefined && history) {
      return flow.filter((status) => {
        const actualIndex = flow.indexOf(status);
        const isHistory = history.some((h) => h.status === status);
        const isCurr = status === currentStatus;
        const isNxt = actualIndex === currentStepIndex + 1;

        // Include if it happened, is happening, or is strictly the next step
        return isHistory || isCurr || isNxt;
      });
    }

    const startIdx =
      previousStepsCount !== undefined
        ? Math.max(0, currentStepIndex - previousStepsCount)
        : 0;

    return flow.slice(startIdx, currentStepIndex + 2);
  };

  const visibleSteps = getVisibleSteps();

  // hasMoreSteps should reflect steps in the lifecycle flow that are not currently visible
  const hasMoreSteps =
    flow.length > visibleSteps.length && currentStepIndex < flow.length - 1;
  const currentConfig = statusConfigs[currentStatus];

  return (
    <TimelineContainer className="px-1">
      {showHeader && (
        <TimelineHeader
          title={title}
          subtitle={subtitle}
          progress={progress}
          badgeLabel={currentConfig?.label}
          badgeIcon={currentConfig?.featherIcon}
        />
      )}

      <View className="relative">
        {visibleSteps.map((status, index) => {
          const actualIndex = flow.indexOf(status);
          const isCompleted =
            actualIndex < currentStepIndex && actualIndex !== -1;
          const isCurrent = status === currentStatus;
          const isNextStep = actualIndex === currentStepIndex + 1;
          const statusEntry = history?.find((s) => s.status === status);
          const statusHistory = history?.filter((s) => s.status === status);
          const config = statusConfigs[status];

          if (!config) return null;

          return (
            <TimelineStep
              key={status}
              index={index}
              isLast={index === visibleSteps.length - 1 && !hasMoreSteps}
              isCompleted={isCompleted}
              isCurrent={isCurrent}
              isNext={isNextStep}
              {...config}
              label={config.label}
              description={config.description}
              timestamp={
                statusEntry?.timestamp
                  ? getTimeAgo(statusEntry.timestamp)
                  : undefined
              }
              notes={statusEntry?.note || statusEntry?.notes}
              historyEntries={statusHistory}
              renderIcon={
                renderIcon
                  ? () => renderIcon?.(status, isCompleted, isCurrent)
                  : undefined
              }
              renderContent={renderContent?.(status, isCompleted, isCurrent)}
            />
          );
        })}

        {hasMoreSteps && (
          <View className="flex-row items-start gap-4 pb-2">
            <View className="shrink-0 size-12 flex-center justify-center">
              <View className="shrink-0 size-6 rounded-full border-2 border-foreground/10 items-center justify-center bg-background-primary">
                <View className="size-2 rounded-full bg-foreground/20" />
              </View>
            </View>
            <View className="flex-1 pt-1">
              <ThemeText className="text-sm font-bold text-foreground-muted">
                {flow.length - visibleSteps.length} more steps
              </ThemeText>
              <ThemeText className="text-xs text-foreground-muted opacity-60">
                Will appear as progress continues
              </ThemeText>
            </View>
          </View>
        )}
      </View>

      {children}
    </TimelineContainer>
  );
};
