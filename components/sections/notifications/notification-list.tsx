import { NotificationCard } from "@/@package/shared/components/cards/notification-card";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useNotifications } from "@/@package/shared/hooks/useNotifications";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { NotificationAction } from "@/@package/shared/lib/notification-utils";
import { useSocketEvent } from "@/@package/shared/providers/websocket-provider";
import { useAuth } from "@/@package/shared/stores/auth-store";
import type { ANotification } from "@/@package/shared/types/schema";
import NotificationService from "@/lib/services/notification";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  SectionList,
  View,
} from "react-native";
import Animated, {
  FadeInDown,
  LinearTransition,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NotificationEmptyState } from "./notification-empty-state";
import { NotificationGroupHeader } from "./notification-group-header";

interface NotificationSection {
  title: string;
  data: ANotification[];
}

export interface NotificationsListProps {
  resolveNotificationActions?: (
    notification: ANotification,
  ) => NotificationAction[];
  onNotificationAction?: (
    action: NotificationAction,
    notification: ANotification,
  ) => Promise<void>;
}

export function NotificationsList({
  resolveNotificationActions,
  onNotificationAction,
}: NotificationsListProps = {}) {
  const router = useRouter();
  const { colors } = useThemeColor();
  const { isAuthenticated } = useAuth();
  const insets = useSafeAreaInsets();
  const {
    sections,
    isLoading,
    isError,
    error,
    formatRelativeTime,
    refetch,
    isRefetching,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useNotifications();

  // Handle new notifications
  useSocketEvent({
    event: "notification",
    onMessage: (data) => {
      refetch();
      NotificationService.schedule({
        title: `New Notification`,
        body: `You have a new ${data.type || "general"} notification`,
        data: {
          type: "notification",
          ...data?.data,
        },
      });
    },
  });

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderListFooter = useCallback(() => {
    if (!isFetchingNextPage) return null;

    return (
      <View className="py-10 items-center">
        <ActivityIndicator size="small" color={colors.foregroundMuted} />
      </View>
    );
  }, [isFetchingNextPage, colors.foregroundMuted]);

  // Render notification item
  const renderItem = useCallback(
    ({ item, index }: { item: ANotification; index: number }) => (
      <Animated.View
        entering={FadeInDown.delay(index * 50).duration(300)}
        layout={LinearTransition}>
        <NotificationCard
          notification={item}
          formatRelativeTime={formatRelativeTime}
          resolveNotificationActions={resolveNotificationActions}
          onNotificationAction={onNotificationAction}
        />
      </Animated.View>
    ),
    [formatRelativeTime, resolveNotificationActions, onNotificationAction],
  );

  // Render section header
  const renderSectionHeader = useCallback(
    ({ section }: { section: NotificationSection }) => (
      <NotificationGroupHeader
        title={section.title}
        count={section.data.length}
      />
    ),
    [],
  );

  // Render empty state
  const renderEmpty = useCallback(() => {
    if (isLoading) {
      return (
        <>
          {/* <NotificationListSkeleton /> */}
          <View className="flex-1 items-center justify-center py-16">
            <ActivityIndicator size="large" color={colors.foregroundMuted} />
            {/* <ThemeText className="text-foreground-primary text-sm mt-4">
            Loading notifications...
          </ThemeText> */}
          </View>
        </>
      );
    }

    // const getNotificationPressHandler = useCallback(
    //   (notification: ANotification) => {
    //     const path = getNotificationDeepLinkPath(notification);
    //     if (path) return () => router.push(path);
    //     return undefined; // Card will open details modal when onPress is undefined
    //   },
    //   [router]
    // );

    if (isError) {
      return (
        <View className="flex-1 items-center justify-center px-8 py-16">
          <Feather name="alert-circle" size={48} color={colors.destructive} />
          <ThemeText className="text-foreground font-bold fx__nt-raleway-bold text-lg text-center mt-4">
            Failed to Load
          </ThemeText>
          <ThemeText className="text-foreground-primary text-sm text-center mt-2">
            {error || "Unable to load notifications. Please try again."}
          </ThemeText>
          <Pressable
            onPress={handleRefresh}
            className="mt-6 px-6 py-3 bg-primary rounded-xl">
            <ThemeText className="text-white font-semibold fx__nt-raleway-semibold">
              Try Again
            </ThemeText>
          </Pressable>
        </View>
      );
    }

    return <NotificationEmptyState />;
  }, [isLoading, isError, error, colors, handleRefresh]);

  // Guest/Unauthenticated state
  if (!isAuthenticated) {
    return (
      <View className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center px-8">
          <Feather name="bell-off" size={48} color={colors.foregroundPrimary} />
          <ThemeText className="text-foreground font-bold fx__nt-raleway-bold text-lg text-center mt-4">
            Sign in to view notifications
          </ThemeText>
          <ThemeText className="text-foreground-primary text-sm text-center mt-2">
            Create an account or login to receive and manage notifications.
          </ThemeText>
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/(auth)/login",
                params: { returnTo: "/(drawer)/(tabs)/notifications" },
              } as any)
            }
            className="mt-6 px-6 py-3 bg-primary rounded-xl">
            <ThemeText className="text-white font-semibold fx__nt-raleway-semibold">
              Sign In
            </ThemeText>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View className="">
      {sections.length > 0 ? (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          contentContainerClassName="p-2"
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          ListFooterComponent={renderListFooter}
          ItemSeparatorComponent={() => <View className="h-0.5" />}
          ListEmptyComponent={renderEmpty}
        />
      ) : (
        <ScrollView
          className="flex-1"
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }>
          {renderEmpty()}
        </ScrollView>
      )}
    </View>
  );
}
