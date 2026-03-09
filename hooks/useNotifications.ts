import { useGetNotifications } from "@/@package/shared/lib/api/notification.query";
import { useNotificationStore } from "@/@package/shared/stores/notification-store";
import { ANotification } from "@/@package/shared/types/schema";
import { useAuth } from "@/stores/auth-store";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo } from "react";

/**
 * Group notifications by date
 */
const groupByDate = (notifications: ANotification[]) => {
  const now = new Date();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const thisWeek = new Date(today);
  thisWeek.setDate(thisWeek.getDate() - 7);

  const groups = {
    today: [] as ANotification[],
    yesterday: [] as ANotification[],
    thisWeek: [] as ANotification[],
    older: [] as ANotification[],
  };

  notifications.forEach((notification) => {
    const createdAt = new Date(notification.createdAt);

    if (createdAt >= today) {
      groups.today.push(notification);
    } else if (createdAt >= yesterday) {
      groups.yesterday.push(notification);
    } else if (createdAt >= thisWeek) {
      groups.thisWeek.push(notification);
    } else {
      groups.older.push(notification);
    }
  });

  return groups;
};

/**
 * Format relative time
 */
const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
};

export interface GroupedNotifications {
  today: ANotification[];
  yesterday: ANotification[];
  thisWeek: ANotification[];
  older: ANotification[];
}

export interface NotificationSection {
  title: string;
  data: ANotification[];
}

/**
 * Custom hook for notifications data access and utilities.
 * Provides notifications data, grouping, and helper functions.
 * Uses React Query for data fetching and notification store for state.
 *
 * Features:
 * - Initial notification fetch on mount (when authenticated)
 * - Track last visit timestamp
 * - Group notifications by date
 * - Computed unread count based on last visit
 * - Auto-refresh on screen focus
 */
export function useNotifications() {
  const { isAuthenticated } = useAuth();
  // Select only what we need from the store (avoid subscribing to whole store object)
  const notifications = useNotificationStore((s) => s.notifications);
  const isInitialized = useNotificationStore((s) => s.isInitialized);

  const setNotifications = useNotificationStore((s) => s.setNotifications);
  const setInitialized = useNotificationStore((s) => s.setInitialized);
  const setLastVisitTimestamp = useNotificationStore(
    (s) => s.setLastVisitTimestamp,
  );
  const getLastVisitTimestamp = useNotificationStore(
    (s) => s.getLastVisitTimestamp,
  );
  const getUnreadCountSinceLastVisit = useNotificationStore(
    (s) => s.getUnreadCountSinceLastVisit,
  );
  const getNotificationByIdFromStore = useNotificationStore(
    (s) => s.getNotificationById,
  );
  const getNotificationsByTypeFromStore = useNotificationStore(
    (s) => s.getNotificationsByType,
  );
  const getUnreadNotificationsFromStore = useNotificationStore(
    (s) => s.getUnreadNotifications,
  );

  // Use React Query for fetching - only enable when authenticated
  const notificationsQuery = useGetNotifications(isAuthenticated);

  // Initialize store on mount
  useEffect(() => {
    if (isAuthenticated && !isInitialized) {
      // Load last visit timestamp from storage
      getLastVisitTimestamp().then((timestamp) => {
        if (!timestamp) {
          // First time - set current time as last visit
          setLastVisitTimestamp(new Date().toISOString());
        }
      });
    }
  }, [
    isAuthenticated,
    isInitialized,
    getLastVisitTimestamp,
    setLastVisitTimestamp,
  ]);

  // Sync store with query data
  useEffect(() => {
    if (notificationsQuery.data && isAuthenticated) {
      setNotifications(notificationsQuery.data);
      if (!isInitialized) {
        setInitialized(true);
      }
    }
  }, [
    notificationsQuery.data,
    isAuthenticated,
    isInitialized,
    setNotifications,
    setInitialized,
  ]);

  // Update last visit timestamp when screen is focused
  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) {
        const now = new Date().toISOString();
        setLastVisitTimestamp(now);
      }
    }, [isAuthenticated, setLastVisitTimestamp]),
  );

  // Group notifications by date
  const groupedNotifications = useMemo(
    () => groupByDate(notifications),
    [notifications],
  );

  // Convert grouped notifications to sections for FlatList
  const sections = useMemo((): NotificationSection[] => {
    const sections: NotificationSection[] = [];

    if (groupedNotifications.today.length > 0) {
      sections.push({ title: "Today", data: groupedNotifications.today });
    }
    if (groupedNotifications.yesterday.length > 0) {
      sections.push({
        title: "Yesterday",
        data: groupedNotifications.yesterday,
      });
    }
    if (groupedNotifications.thisWeek.length > 0) {
      sections.push({
        title: "This Week",
        data: groupedNotifications.thisWeek,
      });
    }
    if (groupedNotifications.older.length > 0) {
      sections.push({ title: "Older", data: groupedNotifications.older });
    }

    return sections;
  }, [groupedNotifications]);

  // Get unread count based on last visit
  // (computed from store state; no need for useMemo deps)
  const unreadCount = getUnreadCountSinceLastVisit();

  // Get notification by ID
  const getNotificationById = useCallback(
    (id: string): ANotification | undefined => {
      return getNotificationByIdFromStore(id);
    },
    [getNotificationByIdFromStore],
  );

  // Get notifications by type
  const getNotificationsByType = useCallback(
    (type: string): ANotification[] => {
      return getNotificationsByTypeFromStore(type);
    },
    [getNotificationsByTypeFromStore],
  );

  // Get unread notifications
  const unreadNotifications = getUnreadNotificationsFromStore();

  // Force refetch notifications from API
  const refetch = useCallback(async () => {
    if (!isAuthenticated) return;
    return notificationsQuery.refetch();
  }, [isAuthenticated, notificationsQuery]);

  return {
    // Data
    notifications,
    groupedNotifications,
    sections,
    unreadNotifications,

    // State (from React Query)
    isLoading: notificationsQuery.isLoading,
    isFetching: notificationsQuery.isFetching,
    isError: notificationsQuery.isError,
    error: notificationsQuery.error?.message,
    isInitialized,

    // Computed values
    unreadCount,
    hasNotifications: notifications.length > 0,

    // Utilities
    getNotificationById,
    getNotificationsByType,
    formatRelativeTime,

    // Actions
    refetch,
  };
}
