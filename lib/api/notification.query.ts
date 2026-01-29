import { queryClient } from "@/@package/shared/config/query-client";
import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { useNotificationStore } from "@/@package/shared/stores/notification-store";
import { ANotification } from "@/@package/shared/types/schema";
import { useMutation, useQuery } from "@tanstack/react-query";
import { log } from "../utils";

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
      log("Failed to mark notification as read:", error);
    },
  });
};

// DELETE /api/v1/notifications/{notificationId}
export const useDeleteNotification = () => {
  const store = useNotificationStore();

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
      log("Failed to delete notification:", error);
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

export async function registerExpoPushToken(payload: unknown) {
  log("♻♻♻♻♻ Registering Push Tokens");
  return makeRequest<{ token: string }>(
    "POST",
    "/notifications/register-token",
    payload
  );
}
