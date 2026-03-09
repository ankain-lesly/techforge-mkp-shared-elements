import { NotificationCard } from "@/@package/shared/components/cards/notification-card";
import Button from "@/@package/shared/components/ui/button";
import { SkeletonUI } from "@/@package/shared/components/ui/skeleton-ui";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useNotifications } from "@/@package/shared/hooks/useNotifications";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { useMarkAllAsRead } from "@/@package/shared/lib/api/notification.query";
import type { ANotification } from "@/@package/shared/types/schema";
import { getNotificationDeepLinkPath } from "@/lib/services/notification-handlers";
import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React, { useCallback } from "react";
import { FlatList, ListRenderItem, RefreshControl, View } from "react-native";

/**
 * Notification center list — sections (Today, Yesterday, This Week, Older),
 * pull-to-refresh, swipe-to-delete, mark all read.
 * Primary action: tap row → detail or deep link.
 * Layout: single column, section headers, premium card design via NotificationCard.
 */
export function NotificationList() {
  const { colors } = useThemeColor();
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    sections,
    isLoading,
    isFetching,
    isError,
    formatRelativeTime,
    refetch,
    unreadCount,
  } = useNotifications();
  const markAllAsRead = useMarkAllAsRead("");
  const isMarkingAll = markAllAsRead.isPending;

  const handleRefresh = useCallback(() => {
    refetch();
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }, [refetch, queryClient]);

  const handleMarkAllRead = useCallback(() => {
    markAllAsRead.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      },
    });
  }, [markAllAsRead, queryClient]);

  const getNotificationPressHandler = useCallback(
    (notification: ANotification) => {
      const path = getNotificationDeepLinkPath(notification);
      if (path) return () => router.push(path);
      return undefined; // Card will open details modal when onPress is undefined
    },
    [router]
  );

  type ListEntry =
    | { type: "header"; title: string }
    | { type: "item"; item: ANotification };
  const listData: ListEntry[] = sections.flatMap((s) => [
    { type: "header" as const, title: s.title },
    ...s.data.map((item) => ({ type: "item" as const, item })),
  ]);

  const renderListItem: ListRenderItem<ListEntry> = useCallback(
    ({ item: entry }: { item: ListEntry }) => {
      if (entry.type === "header") {
        return (
          <View className="pt-4 pb-2">
            <ThemeText className="text-[11px] font-semibold text-foreground-muted uppercase tracking-wider">
              {entry.title}
            </ThemeText>
          </View>
        );
      }
      return (
        <View className="mb-3">
          <NotificationCard
            notification={entry.item}
            formatRelativeTime={formatRelativeTime}
            onPress={getNotificationPressHandler(entry.item)}
          />
        </View>
      );
    },
    [formatRelativeTime, getNotificationPressHandler]
  );

  if (isLoading) {
    return (
      <View className="flex-1 px-4 pt-4">
        <NotificationListSkeleton />
      </View>
    );
  }

  return (
    <FlatList
      data={listData}
      keyExtractor={(entry) =>
        entry.type === "header" ? `h-${entry.title}` : entry.item.id
      }
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingBottom: 32,
      }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isFetching && !isLoading}
          onRefresh={handleRefresh}
          tintColor={colors.foregroundMuted}
        />
      }
      ListHeaderComponent={
        <View className="flex-row items-center justify-between pb-3">
          {unreadCount > 0 ? (
            <Button
              text="Mark all read"
              variant="ghost"
              size="sm"
              onPress={handleMarkAllRead}
              disabled={isMarkingAll}
              className="min-h-9"
            />
          ) : (
            <View />
          )}
        </View>
      }
      ListEmptyComponent={
        <View className="items-center gap-4 py-16 px-6">
          {isError ? (
            <>
              <View className="w-14 h-14 rounded-full bg-destructive/10 items-center justify-center">
                <Feather name="alert-circle" size={28} color={colors.destructive} />
              </View>
              <ThemeText className="text-sm text-foreground-muted text-center">
                Failed to load notifications.
              </ThemeText>
              <Button
                text="Retry"
                variant="outline"
                onPress={handleRefresh}
                size="sm"
              />
            </>
          ) : (
            <>
              <View className="w-16 h-16 rounded-full bg-background-primary items-center justify-center">
                <Feather name="bell" size={28} color={colors.foregroundMuted} />
              </View>
              <ThemeText className="text-base font-medium text-foreground text-center">
                No notifications yet
              </ThemeText>
              <ThemeText className="text-sm text-foreground-muted text-center">
                We&apos;ll notify you about orders, reviews, and support updates.
              </ThemeText>
            </>
          )}
        </View>
      }
      renderItem={renderListItem}
    />
  );
}

function NotificationListSkeleton() {
  return (
    <View className="gap-3">
      {[1, 2, 3, 4, 5].map((i) => (
        <View
          key={i}
          className="flex-row items-center gap-3 px-4 py-3 bg-background-primary rounded-xl">
          <SkeletonUI height={48} width={48} className="rounded-full" />
          <View className="flex-1 gap-2">
            <SkeletonUI height={14} widthPercentage={0.5} />
            <SkeletonUI height={12} widthPercentage={0.8} />
            <SkeletonUI height={10} widthPercentage={0.3} />
          </View>
        </View>
      ))}
    </View>
  );
}
