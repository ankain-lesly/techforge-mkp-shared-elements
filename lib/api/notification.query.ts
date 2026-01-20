import { queryClient } from "@/@package/shared/config/query-client";
import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { ANotification } from "@/@package/shared/types/schema";
import { useMutation, useQuery } from "@tanstack/react-query";
import { log } from "../utils";

export const useGetNotifications = () => {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      return await makeRequest<ANotification[]>("GET", "/notifications");
    },
  });
};

// PATCH /api/v1/notifications/{notificationId}/read
export const useMarkNotificationAsRead = () => {
  return useMutation({
    mutationFn: async ({ notificationId }: { notificationId: string }) =>
      makeRequest("PATCH", `/notifications/${notificationId}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};

// DELETE /api/v1/notifications/{notificationId}
export const useDeleteNotification = () => {
  return useMutation<void, Error, { notificationId: string }>({
    mutationFn: async ({ notificationId }) =>
      makeRequest("DELETE", `/notifications/${notificationId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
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
