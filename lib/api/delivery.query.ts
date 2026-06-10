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
import { LocationCoords } from "../../types";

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

export interface DeliveryLocationInput extends LocationCoords {
  timestamp: number;
}

export interface DeliveryLocationResult {
  location: DeliveryLocationInput;
  history: DeliveryLocationInput[];
  delivery: {
    status: DeliveryStatus;
    driverId: string | null;
    vendorId: string | null;
    id: string;
    orderId: string;
  };
}
// Get Delivery History
export const useGetDeliveryTracking = (deliveryId: string, enabled = true) => {
  return useQuery({
    queryKey: ["deliveries", "tracking", deliveryId],
    queryFn: async () => {
      return await makeRequest<DeliveryLocationResult>(
        "GET",
        `/deliveries/${deliveryId}/location`,
      );
    },

    // Ingestion syncing constraints
    refetchInterval: enabled ? 5000 : false, // Fixed 5-second polling window
    refetchIntervalInBackground: false, // Stops background data drain for customers
    staleTime: 4000, // Data marks as stale right before the next fetch cycle

    // Resilience rules
    retry: (failureCount, error: any) => {
      // If the backend returns 404 (driver offline), pause immediate aggressive retries
      if (error?.response?.status === 404) return false;
      return failureCount < 3;
    },
    enabled: !!deliveryId && enabled,
  });
};

// ==========================
// Accept Delivery Request
// ==========================
interface UpdateDeliveryTrackingPayload {
  location: LocationCoords;
  deliveryId: string;
  orderId?: string;
}

export const useUpdateDeliveryTracking = () => {
  return useMutation({
    mutationFn: async ({
      deliveryId,
      location,
    }: UpdateDeliveryTrackingPayload) => {
      return await makeRequest<DeliveryLocationResult>(
        "PUT",
        `/deliveries/${deliveryId}/location`,
        location,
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
// Start Scheduled Delivery
// ==========================
export const useStartScheduledDelivery = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: startScheduledDeliveryFunc,
    onSuccess: (_, variables) => {
      handleRevalidateQueries(queryClient, variables.deliveryId);
    },
  });
};

export const startScheduledDeliveryFunc = async ({
  deliveryId,
}: {
  deliveryId: string;
}) => {
  return await makeRequest<Delivery>(
    "POST",
    `/deliveries/${deliveryId}/start-scheduled`,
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
// Driver Arrived (pickup or dropoff)
// ==========================
export type DriverArrivedLocationType = "pickup" | "dropoff";

export const useDriverArrived = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      deliveryId,
      locationType,
    }: {
      deliveryId: string;
      locationType: DriverArrivedLocationType;
    }) => {
      return await makeRequest<Delivery>(
        "POST",
        `/deliveries/${deliveryId}/arrived`,
        { locationType },
      );
    },
    onSuccess: (_, variables) => {
      handleRevalidateQueries(queryClient, variables.deliveryId);
    },
  });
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
