import { ANotification } from "@/@package/shared/types/schema";
import { create } from "zustand";
import { devtools } from "zustand/middleware";

// Removed NotificationFilter - handled in API layer

// Essentials only:
interface NotificationState {
  notifications: ANotification[];
  unreadCount: number;
  isLoading: boolean;
  setNotifications: (notifications: ANotification[]) => void;
  setUnreadCount: (count: number) => void;
  setLoading: (loading: boolean) => void;
  addNotificationLocal: (notification: ANotification) => void;
  // --- Optional/advanced methods below commented out for min ---
  // isPushEnabled: boolean;
  // notificationPreferences: {
  //   newOrders: boolean;
  //   earnings: boolean;
  //   system: boolean;
  //   support: boolean;
  // };
  // updateNotificationLocal: (
  //   id: string,
  //   updates: Partial<ANotification>
  // ) => void;
  // removeNotificationLocal: (id: string) => void;
  // clearAllLocal: () => void;
  // setPushEnabled: (enabled: boolean) => void;
  // updateNotificationPreferences: (
  //   preferences: Partial<NotificationState["notificationPreferences"]>
  // ) => void;
  // getNotificationById: (id: string) => ANotification | undefined;
  // getNotificationsByType: (type: string) => ANotification[];
  // getUnreadNotifications: () => ANotification[];
  fetchNotifications: () => Promise<void>;
}


export const useNotifications = create<NotificationState>()(
  devtools(
    (set, get) => ({
      // Initial state
      notifications: [],
      unreadCount: 0,
      isLoading: false,
      // error: null,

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

      // // Set error
      // setError: (error: string | null) => {
      //   set({ error });
      // },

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

// SSR-safe selectors
export const useNotificationList = () => {
  const notifications = useNotifications((state) => state.notifications);

  // Return empty array during SSR to prevent hydration mismatch
  if (typeof window === "undefined") {
    return [];
  }

  return notifications;
};

export const useUnreadCount = () => {
  const unreadCount = useNotifications((state) => state.unreadCount);

  // Return 0 during SSR to prevent hydration mismatch
  if (typeof window === "undefined") {
    return 0;
  }

  return unreadCount;
};

export const useNotificationLoading = () =>
  useNotifications((state) => state.isLoading);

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
