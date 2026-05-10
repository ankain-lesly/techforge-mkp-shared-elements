import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import {
  Delivery,
  DeliveryStatus,
  DeliveryType,
} from "@/@package/shared/types/schema";
import {
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export interface DeliveryFilterStats {
  byStatus: Record<string, number>;
}

export interface DeliveryFilters {
  status?: DeliveryStatus;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  type?: DeliveryType;
  priceRange?: Record<string, any>;
  search?: string;
}

// Get user deliveries
export const useGetDeliveries = (filter = "") => {
  return useQuery({
    queryKey: ["deliveries", filter].filter(Boolean),
    queryFn: async () => {
      return await makeRequest<Delivery[]>("GET", `/deliveries?${filter}`);
    },
  });
};

// Get Assigned Deliveries
export const useGetAssignedDeliveries = (filter = "") => {
  return useQuery({
    queryKey: ["deliveries", "assigned", filter].filter(Boolean),
    queryFn: async () => {
      return await makeRequest<Delivery[]>(
        "GET",
        `/deliveries/assigned?${filter}`,
      );
    },
  });
};

// Get Delivery Requests
export const useGetDeliveryRequests = (filter = "") => {
  return useQuery({
    queryKey: ["deliveries", "requests"],
    queryFn: async () => {
      return await makeRequest<Delivery[]>(
        "GET",
        `/deliveries/requests?${filter}`,
      );
    },
  });
};

export interface DeliveryHistoryStats {
  totalEarnings: number;
  earningsChange: number;
  deliveryCount: number;
  activeHours: string;
  dailyActivity: { day: string; value: number }[];
}

// Get Delivery History
export const useGetDeliveryHistoryStats = (filter: string = "") => {
  return useQuery({
    queryKey: ["deliveries", "history-stats", filter].filter(Boolean),
    queryFn: async () => {
      return await makeRequest<DeliveryHistoryStats>(
        "GET",
        `/deliveries/history-stats?${filter}`,
      );
    },
  });
};
// Get Delivery Details
export const useGetDeliveryDetails = (id: string) => {
  return useQuery({
    queryKey: ["deliveries", id],
    queryFn: async () => {
      return await makeRequest<Delivery>("GET", `/deliveries/${id}`);
    },
  });
};

// Get delivery filter stats (byStatus) with optional date range
export const useGetDeliveryStats = (filter = "") => {
  return useQuery({
    queryKey: ["delivery-stats", filter].filter(Boolean),
    queryFn: async () => {
      const url = `/deliveries/stats?${filter}`;
      return await makeRequest<DeliveryFilterStats>("GET", url);
    },
  });
};

// Delete Delivery
export const useDeleteDelivery = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return await makeRequest("DELETE", `/deliveries/${id}`);
    },
    onSuccess: (_, variables) => {
      handleRevalidateQueries(queryClient, variables);
    },
  });
};

// ==========================
// Accept Delivery Request
// ==========================
export const useAcceptDeliveryRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: acceptDeliveryRequestFunc,
    onSuccess: (_, variables) => {
      handleRevalidateQueries(queryClient, variables.deliveryId);
    },
  });
};

export const acceptDeliveryRequestFunc = async ({
  deliveryId,
  notes,
}: {
  deliveryId: string;
  notes?: string;
}) => {
  return await makeRequest<Delivery>(
    "POST",
    `/deliveries/${deliveryId}/accept`,
    { notes },
  );
};

// ==========================
// Reject Delivery Request
// ==========================
export const useRejectDeliveryRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: rejectDeliveryRequestFunc,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["deliveries", "requests"],
      });
      queryClient.invalidateQueries({
        queryKey: ["deliveries", variables.deliveryId],
      });
    },
  });
};

export const rejectDeliveryRequestFunc = async ({
  deliveryId,
  notes,
}: {
  deliveryId: string;
  notes?: string;
}) => {
  return await makeRequest<Delivery>(
    "POST",
    `/deliveries/${deliveryId}/reject`,
    {
      reason: notes || "Driver declined via notification",
    },
  );
};

// ==========================
// Confirm Delivery (Pickup or Complete)
// ==========================
export const useConfirmDelivery = (type: "pickup" | "complete") => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      deliveryId,
      formData,
    }: {
      deliveryId: string;
      formData?: FormData;
    }) => {
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };
      return await makeRequest(
        "POST",
        `/deliveries/${deliveryId}/${type}`,
        formData,
        config,
      );
    },
    onSuccess: (_, variables) => {
      handleRevalidateQueries(queryClient, variables.deliveryId);
      queryClient.invalidateQueries({
        queryKey: ["deliveries", "history-stats"],
      });
      queryClient.invalidateQueries({
        queryKey: ["deliveries"],
      });
    },
  });
};

// ==========================
// Report Delivery Issue
// ==========================
export const useReportDeliveryIssue = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      deliveryId,
      reason,
      notes,
    }: {
      deliveryId: string;
      reason: string;
      notes?: string;
    }) => {
      return await makeRequest("POST", `/deliveries/${deliveryId}/issue`, {
        reason,
        notes,
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["deliveries", variables.deliveryId],
      });
    },
  });
};

// ==========================
// Cancel Delivery (Generic)
// ==========================
export const useCancelDelivery = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      deliveryId,
      reason,
    }: {
      deliveryId: string;
      reason?: string;
    }) => {
      return await makeRequest("POST", `/deliveries/${deliveryId}/cancel`, {
        reason: reason || "Cancelled by driver",
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["deliveries", variables.deliveryId],
      });
      queryClient.invalidateQueries({
        queryKey: ["deliveries"],
      });
    },
  });
};

// ==========================
// Reopen Delivery
// ==========================
export const useReopenDelivery = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      deliveryId,
      driverId,
      vendorId,
      reason,
    }: {
      deliveryId: string;
      driverId?: string;
      vendorId?: string;
      reason?: string;
    }) => {
      return await makeRequest("POST", `/deliveries/${deliveryId}/reopen`, {
        driverId,
        vendorId,
        reason,
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["deliveries", variables.deliveryId],
      });
      queryClient.invalidateQueries({
        queryKey: ["deliveries", "requests"],
      });
    },
  });
};

function handleRevalidateQueries(queryClient: QueryClient, deliveryId: string) {
  queryClient.invalidateQueries({
    queryKey: ["deliveries", deliveryId],
  });
  queryClient.invalidateQueries({
    queryKey: ["deliveries", "requests"],
  });
  queryClient.invalidateQueries({
    queryKey: ["deliveries", "assigned"],
  });
  // queryClient.invalidateQueries({
  //   queryKey: ["deliveries", "history-stats"],
  // });
  // queryClient.invalidateQueries({
  //   queryKey: ["deliveries"],
  // });
}
