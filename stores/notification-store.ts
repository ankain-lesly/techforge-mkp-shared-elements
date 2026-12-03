import { ANotification } from "@/@package/shared/types/schema";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { devtools } from "zustand/middleware";

const LAST_VISIT_STORAGE_KEY = "@notifications_last_visit";

export function computeUnreadCountSinceLastVisit(
  notifications: ANotification[],
  lastVisitTimestamp: string | null,
): number {
  if (!lastVisitTimestamp) {
    return notifications.filter((n) => !n.isRead).length;
  }
  const lastVisit = new Date(lastVisitTimestamp);
  return notifications.filter(
    (n) => !n.isRead && new Date(n.createdAt) > lastVisit,
  ).length;
}

interface NotificationState {
  notifications: ANotification[];
  isLoading: boolean;
  isInitialized: boolean;
  lastVisitTimestamp: string | null;

  setNotifications: (notifications: ANotification[]) => void;
  setLoading: (loading: boolean) => void;
  setInitialized: (initialized: boolean) => void;
  setLastVisitTimestamp: (timestamp: string) => Promise<void>;
  getLastVisitTimestamp: () => Promise<string | null>;
  getUnreadCountSinceLastVisit: () => number;
  addNotificationLocal: (notification: ANotification) => void;
  updateNotificationLocal: (
    id: string,
    updates: Partial<ANotification>,
  ) => void;
  markAsReadLocal: (id: string) => void;
  removeNotificationLocal: (id: string) => void;
  clearAllLocal: () => void;
  getNotificationById: (id: string) => ANotification | undefined;
  getNotificationsByType: (type: string) => ANotification[];
  getUnreadNotifications: () => ANotification[];
}

export const selectUnreadCountSinceLastVisit = (state: NotificationState) =>
  computeUnreadCountSinceLastVisit(
    state.notifications,
    state.lastVisitTimestamp,
  );

export const useNotificationStore = create<NotificationState>()(
  devtools(
    (set, get) => ({
      notifications: [],
      isLoading: false,
      isInitialized: false,
      lastVisitTimestamp: null,

      setNotifications: (notifications: ANotification[]) => {
        set({ notifications });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setInitialized: (initialized: boolean) => {
        set({ isInitialized: initialized });
      },

      setLastVisitTimestamp: async (timestamp: string) => {
        try {
          await AsyncStorage.setItem(LAST_VISIT_STORAGE_KEY, timestamp);
        } catch (error) {
          console.error("Failed to save last visit timestamp:", error);
        }
        set({ lastVisitTimestamp: timestamp });
      },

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

      getUnreadCountSinceLastVisit: () => {
        const { notifications, lastVisitTimestamp } = get();
        return computeUnreadCountSinceLastVisit(
          notifications,
          lastVisitTimestamp,
        );
      },

      addNotificationLocal: (notification: ANotification) => {
        set((state) => ({
          notifications: [notification, ...state.notifications],
        }));
      },

      updateNotificationLocal: (
        id: string,
        updates: Partial<ANotification>,
      ) => {
        set((state) => ({
          notifications: state.notifications.map((notification) =>
            notification.id === id
              ? { ...notification, ...updates }
              : notification,
          ),
        }));
      },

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
                : n,
            ),
          };
        });
      },

      removeNotificationLocal: (id: string) => {
        set((state) => ({
          notifications: state.notifications.filter(
            (notification) => notification.id !== id,
          ),
        }));
      },

      clearAllLocal: () => {
        set({
          notifications: [],
        });
      },

      getNotificationById: (id: string) => {
        const { notifications } = get();
        return notifications.find((notification) => notification.id === id);
      },

      getNotificationsByType: (type: string) => {
        const { notifications } = get();
        return notifications.filter(
          (notification) => notification.type === type,
        );
      },

      getUnreadNotifications: () => {
        const { notifications } = get();
        return notifications.filter((notification) => !notification.isRead);
      },
    }),
    {
      name: "notifications-store",
    },
  ),
);

export const useNotificationList = () => {
  const notifications = useNotificationStore((state) => state.notifications);

  if (typeof window === "undefined") {
    return [];
  }

  return notifications;
};

export const useNotificationLoading = () =>
  useNotificationStore((state) => state.isLoading);
