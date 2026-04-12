import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { useNotificationStore } from "@/@package/shared/stores/notification-store";
import { ANotification, NotificationPriority, NotificationType } from "@/@package/shared/types/schema";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Get notification by ID
export const useGetNotificationById = (id: string) => {
  return useQuery({
    queryKey: ["notification", id],
    queryFn: async () => {
      return await makeRequest<ANotification>("GET", `/notifications/${id}`);
    },
    enabled: !!id,
  });
};

// Mark notification as read
export const useMarkAsRead = (filter: string = "") => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) =>
      await makeRequest<ANotification>("PATCH", `/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", filter] });
    },
  });
};


// Mark all notifications as read
export const useMarkAllAsRead = (filter: string = "") => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      return await makeRequest<ANotification[]>(
        "PATCH",
        `/notifications/mark-all-read`
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", filter] });
    },
  });
};

// Delete all notifications
export const useDeleteAllNotifications = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      return await makeRequest<ANotification[]>(
        "DELETE",
        `/notifications/delete-all`
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};

// Create notification (admin/vendor only)
export const useCreateNotification = (filter: string = "") => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationData: Partial<ANotification>) => {
      return await makeRequest<ANotification>(
        "POST",
        `/notifications`,
        notificationData
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", filter] });
    },
  });
};

// Create bulk notifications (admin only)
export const useCreateBulkNotifications = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationsData: Partial<ANotification>[]) => {
      return await makeRequest<ANotification[]>("POST", `/notifications/bulk`, {
        notifications: notificationsData,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};

// Update notification
export const useUpdateNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<ANotification>;
    }) => {
      return await makeRequest<ANotification>(
        "PUT",
        `/notifications/${id}`,
        data
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};

// Update notification status (admin only)
export const useUpdateNotificationStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return await makeRequest<ANotification>(
        "PATCH",
        `/notifications/${id}/status`,
        { status }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};

export interface NotificationStats {
  total: number;
  unread: number;
  read: number;
  typeStats: {
    type: NotificationType;
    count: number;
  }[];
  priorityStats: {
    priority: NotificationPriority;
    count: 1;
  }[];
}

// Get notification statistics (admin only)
export const useGetNotificationStats = () => {
  return useQuery({
    queryKey: ["notification-stats"],
    queryFn: async () => {
      return await makeRequest<NotificationStats>(
        "GET",
        `/notifications/stats/summary`
      );
    },
  });
};

// Cleanup expired notifications (admin only)
export const useCleanupExpiredNotifications = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      return await makeRequest<any>("DELETE", `/notifications/cleanup/expired`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notification-stats"] });
    },
  });
};


export const useGetNotifications = (enabled = true) => {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      return await makeRequest<ANotification[]>("GET", "/notifications");
    },
    enabled,
  });
};

// PATCH /api/v1/notifications/{notificationId}/read
export const useMarkNotificationAsRead = () => {
  const store = useNotificationStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ notificationId }: { notificationId: string }) =>
      makeRequest("PATCH", `/notifications/${notificationId}/read`),
    onMutate: async ({ notificationId }) => {
      // Optimistic update - mark as read immediately
      const notification = store.getNotificationById(notificationId);
      if (notification && !notification.isRead) {
        store.markAsReadLocal(notificationId);
      }
    },
    onSuccess: (data, variables) => {
      // Invalidate to sync with server
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (error, variables) => {
      // Rollback optimistic update on error
      const notification = store.getNotificationById(variables.notificationId);
      if (notification) {
        store.updateNotificationLocal(variables.notificationId, {
          isRead: false,
          readAt: notification.readAt || undefined,
        });
      }
      // log("Failed to mark notification as read:", error);
    },
  });
};

// Mark notification as unread
export const useMarkAsUnread = (filter: string = "") => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) =>
      await makeRequest<ANotification>("PATCH", `/notifications/${id}/unread`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", filter] });
    },
  });
};
// DELETE /api/v1/notifications/{notificationId}
export const useDeleteNotification = () => {
  const store = useNotificationStore();
  const queryClient = useQueryClient();

  return useMutation<void, Error, { notificationId: string }>({
    mutationFn: async ({ notificationId }) =>
      makeRequest("DELETE", `/notifications/${notificationId}`),
    onMutate: async ({ notificationId }) => {
      // Optimistic update - remove immediately
      const notification = store.getNotificationById(notificationId);
      if (notification) {
        store.removeNotificationLocal(notificationId);
      }
    },
    onSuccess: () => {
      // Invalidate to sync with server
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (error, variables) => {
      // Rollback optimistic update on error
      // Re-add the notification (we need to restore it from cache or refetch)
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      // log("Failed to delete notification:", error);
    },
  });
};

// DELETE /api/v1/notifications/unregister-token
export const useUnregisterPushToken = () => {
  return useMutation({
    mutationFn: async (payload) =>
      makeRequest<{ token: string }>(
        "DELETE",
        "/notifications/unregister-token",
        payload
      ),
  });
};

// >>>>>>>>>>>>>>>>>>>>>>>>>>>>>
// BLOCK: API Direct Calls
// >>>>>>>>>>>>>>>>>>>>>>>>>>>>>
// Register Push token to database
export type RegisterPushTokenAppId = "drive" | "manager" | "eats" | "shopping";
export type RegisterPushTokenInput = {
  platform: "mobile" | "web";
  token: string;
  appId: RegisterPushTokenAppId;
  deviceName?: string | null;
  deviceId?: string | null;
  osVersion?: string | null;
  appVersion?: string | null;
  manufacturer?: string | null;
  model?: string | null;
}

export async function registerExpoPushToken(payload: RegisterPushTokenInput) {
  // log("♻♻♻♻♻ Registering Push Tokens");
  return makeRequest<{ token: string }>(
    "POST",
    "/notifications/register-token",
    payload
  );
}
