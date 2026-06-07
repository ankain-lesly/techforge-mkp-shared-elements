import { Badge } from "@/@package/shared/components/badge";
import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { NotificationDetailsModal } from "@/@package/shared/components/modal/notification-details-modal";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import {
  useDeleteNotification,
  useMarkNotificationAsRead,
} from "@/@package/shared/lib/api/notification.query";
import {
  getNotificationSubtitle,
  NOTIFICATION_TYPE_CONFIG,
  NotificationAction,
  PRIORITY_CONFIG,
} from "@/@package/shared/lib/notification-utils";
import { cn, formatDate } from "@/@package/shared/lib/utils";
import type { ANotification } from "@/@package/shared/types/schema";
import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useRef } from "react";
import { Pressable, View } from "react-native";
import ReanimatedSwipeable, {
  SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, {
  SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import AssetPreviewModal, {
  AssetPreviewData,
} from "../modal/asset-preview-modal";

const SWIPEABLE_THRESHOLD = 50;

interface NotificationCardProps {
  notification: ANotification;
  onPress?: () => void;
  formatRelativeTime?: (dateString: string) => string;
  resolveNotificationActions?: (
    notification: ANotification,
  ) => NotificationAction[];
  onNotificationAction?: (
    action: NotificationAction,
    notification: ANotification,
  ) => Promise<void>;
}

// Left Action: Mark as Read
const LeftAction = (prog: SharedValue<number>, drag: SharedValue<number>) => {
  const hasReachedThresholdUp = useSharedValue(false);
  const hasReachedThresholdDown = useSharedValue(false);

  useAnimatedReaction(
    () => drag.value,
    (dragValue) => {
      if (
        Math.abs(dragValue) > SWIPEABLE_THRESHOLD &&
        !hasReachedThresholdUp.value
      ) {
        scheduleOnRN(Haptics.impactAsync, Haptics.ImpactFeedbackStyle.Medium);
        hasReachedThresholdUp.value = true;
        hasReachedThresholdDown.value = false;
      } else if (
        Math.abs(dragValue) < SWIPEABLE_THRESHOLD &&
        !hasReachedThresholdDown.value
      ) {
        scheduleOnRN(Haptics.impactAsync, Haptics.ImpactFeedbackStyle.Medium);
        hasReachedThresholdUp.value = false;
        hasReachedThresholdDown.value = true;
      }
    },
  );

  const iconStyleAnimation = useAnimatedStyle(() => {
    const translateX =
      drag.value < SWIPEABLE_THRESHOLD ? drag.value - SWIPEABLE_THRESHOLD : 0;
    return {
      transform: [{ translateX }],
    };
  });

  return (
    <Animated.View className="bg-primary flex-1 justify-center items-start">
      <Animated.View
        className="flex-row items-center justify-center h-full w-14"
        style={iconStyleAnimation}>
        <Ionicons name="checkmark-done" size={24} color="white" />
      </Animated.View>
    </Animated.View>
  );
};

// Right Action: Delete
const RightAction = (prog: SharedValue<number>, drag: SharedValue<number>) => {
  const hasReachedThresholdUp = useSharedValue(false);
  const hasReachedThresholdDown = useSharedValue(false);

  useAnimatedReaction(
    () => drag.value,
    (dragValue) => {
      if (
        Math.abs(dragValue) > SWIPEABLE_THRESHOLD &&
        !hasReachedThresholdUp.value
      ) {
        scheduleOnRN(Haptics.impactAsync, Haptics.ImpactFeedbackStyle.Medium);
        hasReachedThresholdUp.value = true;
        hasReachedThresholdDown.value = false;
      } else if (
        Math.abs(dragValue) < SWIPEABLE_THRESHOLD &&
        !hasReachedThresholdDown.value
      ) {
        scheduleOnRN(Haptics.impactAsync, Haptics.ImpactFeedbackStyle.Medium);
        hasReachedThresholdUp.value = false;
        hasReachedThresholdDown.value = true;
      }
    },
  );

  const iconStyleAnimation = useAnimatedStyle(() => {
    const translateX =
      drag.value > -SWIPEABLE_THRESHOLD ? drag.value + SWIPEABLE_THRESHOLD : 0;
    return {
      transform: [{ translateX }],
    };
  });

  return (
    <Animated.View className="bg-destructive flex-1 justify-center items-end">
      <Animated.View
        className="flex-row items-center justify-center h-full w-14"
        style={iconStyleAnimation}>
        <Ionicons name="trash" size={24} color="white" />
      </Animated.View>
    </Animated.View>
  );
};

export const NotificationCard = React.memo(
  ({
    notification,
    onPress,
    resolveNotificationActions,
    onNotificationAction,
  }: NotificationCardProps) => {
    useThemeColor(); // keep theme hook consistent with app styling
    const modal = useLeeModal();
    const { colors } = useThemeColor();

    // Animation values for removal
    const cardOpacity = useSharedValue(1);
    const cardScale = useSharedValue(1);
    const isRemoving = useSharedValue(false);

    // Swipeable ref
    const reanimatedSwipeableRef = useRef<SwipeableMethods>(null);

    // Mutations
    const markAsReadMutation = useMarkNotificationAsRead();
    const deleteMutation = useDeleteNotification();

    // Get notification type config
    const typeConfig =
      NOTIFICATION_TYPE_CONFIG[notification.type] ||
      NOTIFICATION_TYPE_CONFIG.other;
    const isRead = notification.isRead;

    // Priority config (only show if high or urgent)
    const priorityConfig =
      notification.priority === "high" // || notification.priority === "urgent"
        ? PRIORITY_CONFIG[notification.priority]
        : null;

    // Format time
    const timeText = formatDate(notification.createdAt);

    const subtitle = getNotificationSubtitle(notification);

    // Derive media presence from notification.data
    const mediaCount = (() => {
      const raw = notification.data?.media;
      if (!raw) return 0;
      return Array.isArray(raw) ? raw.length : 1;
    })();

    const openPreview = () => {
      const media = notification.data?.media;
      if (!media) return;
      modal.show<AssetPreviewData>({
        component: AssetPreviewModal,
        data: { url: media, title: notification.title },
        // presentation: "fullScreenModal",
      });
    };
    // Handle mark as read
    const handleMarkAsRead = useCallback(async () => {
      if (notification.isRead) {
        // Already read, just close
        reanimatedSwipeableRef.current?.close();
        return;
      }

      // Mark as read
      try {
        await markAsReadMutation.mutateAsync({
          notificationId: notification.id,
        });
      } catch {
        // Error handling is done in the mutation
      }
      reanimatedSwipeableRef.current?.close();
    }, [notification.id, notification.isRead, markAsReadMutation]);

    // Handle delete
    const performDelete = useCallback(async () => {
      try {
        await deleteMutation.mutateAsync({ notificationId: notification.id });
      } catch {
        // Revert animation on error
        cardOpacity.value = withTiming(1, { duration: 200 });
        cardScale.value = withTiming(1, { duration: 200 });
        isRemoving.value = false;
        reanimatedSwipeableRef.current?.close();
      }
    }, [notification.id, deleteMutation, cardOpacity, cardScale, isRemoving]);

    // Handle swipe open
    const onSwipeableOpen = useCallback(
      (direction: "left" | "right") => {
        if (direction === "left") {
          // Mark as read/unread
          handleMarkAsRead();
        } else if (direction === "right") {
          // Delete
          if (isRemoving.value) return;
          isRemoving.value = true;

          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

          // Animate card removal
          cardOpacity.value = withTiming(0, { duration: 250 });
          cardScale.value = withTiming(0.8, { duration: 250 }, (finished) => {
            if (finished) {
              scheduleOnRN(performDelete);
            }
          });
        }
      },
      [handleMarkAsRead, performDelete, cardOpacity, cardScale, isRemoving],
    );

    // Animated style for card removal
    const animatedCardStyle = useAnimatedStyle(() => {
      return {
        opacity: cardOpacity.value,
        transform: [{ scaleY: cardScale.value }],
        transformOrigin: "top",
        overflow: "hidden" as const,
      };
    });

    // Handle card press
    const handlePress = useCallback(async () => {
      if (onPress) {
        onPress();
      } else {
        // Open details modal
        modal.show({
          component: NotificationDetailsModal,
          presentation: "bottomFullScreen",
          data: {
            notification,
            actions: resolveNotificationActions?.(notification) ?? [],
            onAction: onNotificationAction,
          },
        });

        // Mark as read if unread
        if (!notification.isRead) {
          markAsReadMutation.mutate({ notificationId: notification.id });
        }
      }
    }, [
      notification,
      onPress,
      modal,
      markAsReadMutation,
      resolveNotificationActions,
      onNotificationAction,
    ]);

    // const getNotificationPressHandler = useCallback(
    //   (notification: ANotification) => {
    //     const path = getNotificationDeepLinkPath(notification);
    //     if (path) return () => router.push(path);
    //     return undefined; // Card will open details modal when onPress is undefined
    //   },
    //   [router]
    // );

    return (
      <Animated.View style={animatedCardStyle}>
        <ReanimatedSwipeable
          ref={reanimatedSwipeableRef}
          // IMPORTANT: keep left actions mounted (it uses hooks)
          renderLeftActions={LeftAction}
          renderRightActions={RightAction}
          onSwipeableOpen={onSwipeableOpen}
          leftThreshold={SWIPEABLE_THRESHOLD}
          rightThreshold={SWIPEABLE_THRESHOLD}>
          <Pressable
            onPress={handlePress}
            className={cn(
              "bg-background-primary/80 rounded-lg _border py-4 px-4",
              // !isRead && "border-primary/30"
            )}>
            <View className="flex-row gap-3">
              {/* Icon */}
              <View
                className="w-12 h-12 rounded-full items-center justify-center"
                style={{ backgroundColor: typeConfig.color + "10" }}>
                <Feather
                  name={typeConfig.icon}
                  size={20}
                  // color={typeConfig.bgColor}
                  // color={colors.foreground}
                  color={"grey"}
                />
              </View>

              {/* Content */}
              <View className="flex-1">
                {/* Gmail-like top row: subtitle (left) + time (right) */}
                <View className="flex-row items-center justify-between">
                  <ThemeText
                    className={cn(
                      "text-base flex-1 mr-2",
                      !isRead
                        ? "text-foreground font-bold"
                        : "text-foreground-muted",
                    )}
                    numberOfLines={1}>
                    {subtitle}
                  </ThemeText>
                  <View className="flex-row items-center gap-2">
                    <ThemeText
                      className={cn(
                        "text-xs uppercase_",
                        !isRead
                          ? "text-foreground-primary"
                          : "text-foreground-muted",
                      )}>
                      {timeText}
                    </ThemeText>

                    {!isRead && (
                      <View className="w-2 h-2 rounded-full bg-primary" />
                    )}
                  </View>
                </View>

                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    {/* Subject (title) */}
                    <ThemeText
                      className={cn(
                        "text-base",
                        !isRead
                          ? "text-foreground font-bold"
                          : "text-foreground-muted",
                      )}
                      numberOfLines={1}>
                      {notification.title}
                    </ThemeText>
                    {/* Snippet (description/message) */}
                    <ThemeText
                      className="text-foreground-muted text-sm"
                      numberOfLines={1}>
                      {notification.message}
                    </ThemeText>

                    {mediaCount > 0 && (
                      <Pressable
                        hitSlop={7}
                        onPress={openPreview}
                        className="self-baseline">
                        <Badge
                          className={cn(
                            "border",
                            isRead && "border-border bg-border",
                            !isRead && "border-yellow-500 bg-transparent",
                          )}>
                          <View className="flex-row items-center gap-2">
                            <Feather
                              name="image"
                              size={13}
                              color={
                                isRead ? colors.foregroundMuted : colors.warning
                              }
                            />
                            {mediaCount > 0 && (
                              <ThemeText
                                className={cn(
                                  "text-[11px] font-medium",
                                  isRead
                                    ? "text-foreground-muted"
                                    : "text-warning",
                                )}>
                                {mediaCount} media
                              </ThemeText>
                            )}
                          </View>
                        </Badge>
                      </Pressable>
                    )}
                  </View>
                  <View className="flex-row items-center justify-end gap-2">
                    {priorityConfig && (
                      <Badge
                        label={priorityConfig.label}
                        color={priorityConfig.color}
                        bgColor={priorityConfig.bgColor}
                        size="xs"
                      />
                    )}
                  </View>
                </View>
              </View>
            </View>
          </Pressable>
        </ReanimatedSwipeable>
      </Animated.View>
    );
  },
);

NotificationCard.displayName = "NotificationCard";
