import { NotificationCard } from "@/@package/shared/components/cards/notification-card";
import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { CustomHeader } from "@/@package/shared/components/ui/custom-header";
import { SkeletonUI } from "@/@package/shared/components/ui/skeleton-ui";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useNotifications } from "@/@package/shared/hooks/useNotifications";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import type { ANotification } from "@/@package/shared/types/schema";
// import { useNotifications } from "@/hooks/useNotifications";
import { useAuth } from "@/stores/auth-store";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  SectionList,
  View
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

export function NotificationsList() {
  const router = useRouter();
  const { colors } = useThemeColor();
  const modal = useLeeModal();
  const { isAuthenticated } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const insets = useSafeAreaInsets();
  const {
    sections,
    unreadCount,
    isLoading,
    isError,
    error,
    formatRelativeTime,
    refetch,
  } = useNotifications();

  // Handle pull to refresh
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [refetch]);

  // Render notification item
  const renderItem = useCallback(
    ({ item, index }: { item: ANotification; index: number }) => (
      <Animated.View
        entering={FadeInDown.delay(index * 50).duration(300)}
        layout={LinearTransition}>
        <NotificationCard
          notification={item}
          formatRelativeTime={formatRelativeTime}
        />
      </Animated.View>
    ),
    [formatRelativeTime]
  );

  // Render section header
  const renderSectionHeader = useCallback(
    ({ section }: { section: NotificationSection }) => (
      <NotificationGroupHeader
        title={section.title}
        count={section.data.length}
      />
    ),
    []
  );

  // Render empty state
  const renderEmpty = useCallback(() => {
    if (isLoading) {
      return (
        <View className="flex-1 items-center justify-center py-16">
          <ActivityIndicator size="large" color={colors.primary} />
          <ThemeText className="text-foreground-primary text-sm mt-4">
            Loading notifications...
          </ThemeText>
        </View>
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
        <CustomHeader title="Notifications" className="bg-background-primary" />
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
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
          ItemSeparatorComponent={() => <View className="h-0.5" />}
          ListEmptyComponent={renderEmpty}
        />
      ) : (
        <ScrollView
          className="flex-1"
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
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
