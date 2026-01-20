import { queryClient } from "@/@package/shared/config/query-client";
import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { Delivery } from "@/@package/shared/types/schema";
import { useMutation, useQuery } from "@tanstack/react-query";

// Get Deliveries
// export const useGetDeliveryRequests = (filter = "") => {
export const useGetDeliveryRequests = (filter = "") => {
  return useQuery({
    queryKey: ['deliveries', 'requests'],
    queryFn: async () => {
      return await makeRequest<Delivery[]>(
        "GET",
        `/deliveries/driver?${filter}`
      );
    },
  });
};

// Get Delivery Requests
export const useGetAvailableDeliveries = (filter = "") => {
  return useQuery({
    queryKey: ['deliveries', 'available'],
    queryFn: async () => {
      return await makeRequest<Delivery[]>(
        "GET",
        `/deliveries/available?${filter}`
      );
    },
  });
};

// Get Delivery History
export const useGetDeliveries = (filter = "") => {
  return useQuery({
    queryKey: ['deliveries'],
    queryFn: async () => {
      return await makeRequest<Delivery[]>(
        "GET",
        `/deliveries?${filter}`
      );
    },
  });
};
// Get Delivery Details
export const useGetDeliveryDetails = (id = "") => {
  return useQuery({
    queryKey: ['deliveries', id],
    queryFn: async () => {
      return await makeRequest<Delivery>("GET", `/deliveries/${id}`);
    },
  });
};



// ==========================
// Accept Delivery Request
// ==========================
export const useAcceptDeliveryRequest = () => {
  return useMutation({
    mutationFn: acceptDeliveryRequestFunc,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['deliveries', 'requests'],
      });
    },
    onError: () => {
      queryClient.invalidateQueries({
        queryKey: ['deliveries', 'requests'],
      });
    },
  });
};

export const acceptDeliveryRequestFunc = async ({
  requestId,
}: {
  requestId: string;
}) => {
  return await makeRequest<Delivery>("POST", `/deliveries/${requestId}/accept`);
};

// ==========================
// Reject Delivery Request
// ==========================
export const useRejectDeliveryRequest = () => {
  return useMutation({
    mutationFn: rejectDeliveryRequestFunc,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['deliveries', 'requests'],
      });
    },
    onError: () => {
      queryClient.invalidateQueries({
        queryKey: ['deliveries', 'requests'],
      });
    },
  });
};

export const rejectDeliveryRequestFunc = async ({
  requestId,
  notes,
}: {
  requestId: string;
  notes?: string;
}) => {
  return await makeRequest<Delivery>(
    "POST",
    `/deliveries/${requestId}/reject`,
    {
      reason: notes || "Driver declined via notification",
    }
  );
};

// ==========================
// Confirm Pickup
// ==========================
export const useConfirmDelivery = (type: "pickup" | "complete") => {
  return useMutation({
    mutationFn: async ({ deliveryId, formData }: any) => {
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };
      return await makeRequest(
        "POST",
        `/deliveries/${deliveryId}/${type}`,
        formData,
        config
      );
    },
  });
};
