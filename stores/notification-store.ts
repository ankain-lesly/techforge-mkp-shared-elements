import { ANotification } from "@/@package/shared/types/schema";
// Use the storage Util
import AsyncStorage from "@react-native-async-storage/async-storage";

import { create } from "zustand";
import { devtools } from "zustand/middleware";

const LAST_VISIT_STORAGE_KEY = "@notifications_last_visit";

interface NotificationState {
  notifications: ANotification[];
  unreadCount: number;
  isLoading: boolean;
  isInitialized: boolean;
  lastVisitTimestamp: string | null;
  
  // Actions
  setNotifications: (notifications: ANotification[]) => void;
  setUnreadCount: (count: number) => void;
  setLoading: (loading: boolean) => void;
  setInitialized: (initialized: boolean) => void;
  setLastVisitTimestamp: (timestamp: string) => Promise<void>;
  getLastVisitTimestamp: () => Promise<string | null>;
  getUnreadCountSinceLastVisit: () => number;
  addNotificationLocal: (notification: ANotification) => void;
  updateNotificationLocal: (
    id: string,
    updates: Partial<ANotification>
  ) => void;
  markAsReadLocal: (id: string) => void;
  removeNotificationLocal: (id: string) => void;
  clearAllLocal: () => void;
  getNotificationById: (id: string) => ANotification | undefined;
  getNotificationsByType: (type: string) => ANotification[];
  getUnreadNotifications: () => ANotification[];
}

export const useNotificationStore = create<NotificationState>()(
  devtools(
    (set, get) => ({
      // Initial state
      notifications: [],
      unreadCount: 0,
      isLoading: false,
      isInitialized: false,
      lastVisitTimestamp: null,

      // Set notifications
      setNotifications: (notifications: ANotification[]) => {
        set({ notifications });
      },

      // Set unread count
      setUnreadCount: (count: number) => {
        set({ unreadCount: count });
      },

      // Set loading state
      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      // Set initialized flag
      setInitialized: (initialized: boolean) => {
        set({ isInitialized: initialized });
      },

      // Set last visit timestamp and persist to AsyncStorage
      setLastVisitTimestamp: async (timestamp: string) => {
        try {
          await AsyncStorage.setItem(LAST_VISIT_STORAGE_KEY, timestamp);
          set({ lastVisitTimestamp: timestamp });
        } catch (error) {
          console.error("Failed to save last visit timestamp:", error);
          // Still update state even if storage fails
          set({ lastVisitTimestamp: timestamp });
        }
      },

      // Get last visit timestamp from AsyncStorage
      getLastVisitTimestamp: async (): Promise<string | null> => {
        try {
          const timestamp = await AsyncStorage.getItem(LAST_VISIT_STORAGE_KEY);
          if (timestamp) {
            set({ lastVisitTimestamp: timestamp });
            return timestamp;
          }
          return null;
        } catch (error) {
          console.error("Failed to get last visit timestamp:", error);
          return null;
        }
      },

      // Compute unread count based on last visit timestamp
      getUnreadCountSinceLastVisit: () => {
        const { notifications, lastVisitTimestamp } = get();
        if (!lastVisitTimestamp) {
          // If no last visit, return all unread notifications
          return notifications.filter((n) => !n.isRead).length;
        }
        // Return unread notifications created after last visit
        return notifications.filter(
          (n) =>
            !n.isRead &&
            new Date(n.createdAt) > new Date(lastVisitTimestamp)
        ).length;
      },

      // Add notification locally (no API call)
      addNotificationLocal: (notification: ANotification) => {
        set((state) => ({
          notifications: [notification, ...state.notifications],
          unreadCount: state.unreadCount + 1,
        }));
      },

      // Update notification locally (no API call)
      updateNotificationLocal: (
        id: string,
        updates: Partial<ANotification>
      ) => {
        set((state) => {
          const notification = state.notifications.find((n) => n.id === id);
          const wasUnread = notification && !notification.isRead;
          const willBeUnread =
            updates.isRead === false ||
            (updates.isRead === undefined && wasUnread);

          return {
            notifications: state.notifications.map((notification) =>
              notification.id === id
                ? { ...notification, ...updates }
                : notification
            ),
            unreadCount:
              wasUnread && !willBeUnread
                ? Math.max(0, state.unreadCount - 1)
                : !wasUnread && willBeUnread
                  ? state.unreadCount + 1
                  : state.unreadCount,
          };
        });
      },

      // Mark notification as read locally (optimistic update)
      markAsReadLocal: (id: string) => {
        set((state) => {
          const notification = state.notifications.find((n) => n.id === id);
          if (!notification || notification.isRead) {
            return state;
          }

          return {
            notifications: state.notifications.map((n) =>
              n.id === id
                ? { ...n, isRead: true, readAt: new Date().toISOString() }
                : n
            ),
            unreadCount: Math.max(0, state.unreadCount - 1),
          };
        });
      },

      // Remove notification locally (no API call)
      removeNotificationLocal: (id: string) => {
        set((state) => {
          const notification = state.notifications.find((n) => n.id === id);
          return {
            notifications: state.notifications.filter(
              (notification) => notification.id !== id
            ),
            unreadCount:
              notification && !notification.isRead
                ? Math.max(0, state.unreadCount - 1)
                : state.unreadCount,
          };
        });
      },

      // Clear all notifications locally (no API call)
      clearAllLocal: () => {
        set({
          notifications: [],
          unreadCount: 0,
        });
      },

      // Get notification by ID
      getNotificationById: (id: string) => {
        const { notifications } = get();
        return notifications.find((notification) => notification.id === id);
      },

      // Get notifications by type
      getNotificationsByType: (type: string) => {
        const { notifications } = get();
        return notifications.filter(
          (notification) => notification.type === type
        );
      },

      // Get unread notifications
      getUnreadNotifications: () => {
        const { notifications } = get();
        return notifications.filter((notification) => !notification.isRead);
      },
    }),
    {
      name: "notifications-store",
    }
  )
);

// Keep the old export name for backward compatibility
// export const useNotifications = useNotifications;

// SSR-safe selectors
export const useNotificationList = () => {
  const notifications = useNotificationStore((state) => state.notifications);

  // Return empty array during SSR to prevent hydration mismatch
  if (typeof window === "undefined") {
    return [];
  }

  return notifications;
};

export const useUnreadCount = () => {
  const getUnreadCountSinceLastVisit = useNotificationStore(
    (state) => state.getUnreadCountSinceLastVisit
  );

  // Return 0 during SSR to prevent hydration mismatch
  if (typeof window === "undefined") {
    return 0;
  }

  return getUnreadCountSinceLastVisit();
};

export const useNotificationLoading = () =>
  useNotificationStore((state) => state.isLoading);

// export const useUnreadNotifications = () => {
//   const getUnreadNotifications = useNotifications(
//     (state) => state.getUnreadNotifications
//   );

//   // Return empty array during SSR to prevent hydration mismatch
//   if (typeof window === "undefined") {
//     return [];
//   }

//   return getUnreadNotifications();
// };
