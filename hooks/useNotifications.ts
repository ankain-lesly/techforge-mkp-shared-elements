import {
  flattenNotificationPages,
  useGetNotifications,
} from "@/@package/shared/lib/api/notification.query";
import { useAuth } from "@/@package/shared/stores/auth-store";
import {
  selectUnreadCountSinceLastVisit,
  useNotificationStore,
} from "@/@package/shared/stores/notification-store";
import { ANotification } from "@/@package/shared/types/schema";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo } from "react";
import { formatDate } from "../lib/utils";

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

const formatRelativeTime = (dateString: string): string => {
  return formatDate(dateString);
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

/** Load persisted last-visit + sync React Query list into the store. */
function useNotificationStoreSync(isAuthenticated: boolean) {
  const isInitialized = useNotificationStore((s) => s.isInitialized);
  const setNotifications = useNotificationStore((s) => s.setNotifications);
  const setInitialized = useNotificationStore((s) => s.setInitialized);
  const getLastVisitTimestamp = useNotificationStore(
    (s) => s.getLastVisitTimestamp,
  );

  const notificationsQuery = useGetNotifications(isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      getLastVisitTimestamp();
    }
  }, [isAuthenticated, getLastVisitTimestamp]);

  useEffect(() => {
    if (!isAuthenticated || !notificationsQuery.isSuccess) return;

    const allNotifications = flattenNotificationPages(notificationsQuery.data);
    setNotifications(allNotifications);
    if (!isInitialized) {
      setInitialized(true);
    }
  }, [
    notificationsQuery.data,
    notificationsQuery.isSuccess,
    isAuthenticated,
    isInitialized,
    setNotifications,
    setInitialized,
  ]);

  return notificationsQuery;
}

/**
 * Resets last-visit when the notifications screen is focused.
 * Use only on the notifications screen — not for dashboard/drawer badges.
 */
export function useNotificationVisitTracker() {
  const { isAuthenticated } = useAuth();
  const setLastVisitTimestamp = useNotificationStore(
    (s) => s.setLastVisitTimestamp,
  );

  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) {
        setLastVisitTimestamp(new Date().toISOString());
      }
    }, [isAuthenticated, setLastVisitTimestamp]),
  );
}

export function useNotifications() {
  const { isAuthenticated } = useAuth();
  const notifications = useNotificationStore((s) => s.notifications);
  const isInitialized = useNotificationStore((s) => s.isInitialized);
  const unreadCount = useNotificationStore(selectUnreadCountSinceLastVisit);

  const getNotificationByIdFromStore = useNotificationStore(
    (s) => s.getNotificationById,
  );
  const getNotificationsByTypeFromStore = useNotificationStore(
    (s) => s.getNotificationsByType,
  );
  const getUnreadNotificationsFromStore = useNotificationStore(
    (s) => s.getUnreadNotifications,
  );

  const notificationsQuery = useNotificationStoreSync(isAuthenticated);

  const groupedNotifications = useMemo(
    () => groupByDate(notifications),
    [notifications],
  );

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

  const getNotificationById = useCallback(
    (id: string): ANotification | undefined => {
      return getNotificationByIdFromStore(id);
    },
    [getNotificationByIdFromStore],
  );

  const getNotificationsByType = useCallback(
    (type: string): ANotification[] => {
      return getNotificationsByTypeFromStore(type);
    },
    [getNotificationsByTypeFromStore],
  );

  const unreadNotifications = getUnreadNotificationsFromStore();

  const refetch = useCallback(async () => {
    return await notificationsQuery.refetch();
  }, [notificationsQuery]);

  return {
    notifications,
    groupedNotifications,
    sections,
    unreadNotifications,
    isLoading: notificationsQuery.isLoading,
    isFetching: notificationsQuery.isFetching,
    isRefetching: notificationsQuery.isRefetching,
    isFetchingNextPage: notificationsQuery.isFetchingNextPage,
    isError: notificationsQuery.isError,
    error: notificationsQuery.error?.message,
    isInitialized,
    unreadCount,
    hasNotifications: notifications.length > 0,
    hasNextPage: notificationsQuery.hasNextPage,
    getNotificationById,
    getNotificationsByType,
    formatRelativeTime,
    refetch,
    fetchNextPage: notificationsQuery.fetchNextPage,
  };
}

export const useUnreadCount = () => {
  const { isAuthenticated } = useAuth();
  useNotificationStoreSync(isAuthenticated);
  return useNotificationStore(selectUnreadCountSinceLastVisit);
};
