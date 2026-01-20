import { PaymentAccount, PaymentMethod } from "@/@package/shared/types/schema";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { makeRequest } from "./utils/api-fetch";

// Query Keys
export const paymentMethodKeys = {
  all: ["payment-methods"] as const,
  lists: () => [...paymentMethodKeys.all, "list"] as const,
  list: (filters: Record<string, any>) => [...paymentMethodKeys.lists(), filters] as const,
  details: () => [...paymentMethodKeys.all, "detail"] as const,
  detail: (id: string) => [...paymentMethodKeys.details(), id] as const,
  default: () => [...paymentMethodKeys.all, "default"] as const,
  accounts: () => [...paymentMethodKeys.all, "accounts"] as const,
};


// React Query Hooks
export const usePaymentMethods = (params?: Record<string, any>) => {
  return useQuery({
    queryKey: paymentMethodKeys.list(params || {}),
    queryFn: async () => {
      const queryParams = new URLSearchParams();

      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            queryParams.append(key, String(value));
          }
        });
      }

      const url = `/payments/methods${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
      return await makeRequest<PaymentMethod[]>("GET", url);
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const usePaymentMethod = (id: string) => {
  return useQuery({
    queryKey: paymentMethodKeys.detail(id),
    queryFn: async () => {
      return await makeRequest<PaymentMethod>("GET", `/payments/methods/${id}`);
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useDefaultPaymentMethod = () => {
  return useQuery({
    queryKey: paymentMethodKeys.default(),
    queryFn: async () => {
      return await makeRequest<PaymentMethod>("GET", "/payments/methods/default");
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useAvailablePaymentAccounts = () => {
  return useQuery({
    queryKey: paymentMethodKeys.accounts(),
    queryFn: async () => {
      return await makeRequest<PaymentAccount[]>("GET", "/payments/methods/accounts");
    },
    staleTime: 10 * 60 * 1000, // 10 minutes (accounts don't change often)
  });
};

// Mutations
export const useCreatePaymentMethod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<PaymentMethod>) => {
      return await makeRequest<PaymentMethod>(
        "POST",
        "/payments/methods",
        data
      );
    },
    onSuccess: () => {
      // Invalidate and refetch payment methods
      queryClient.invalidateQueries({ queryKey: paymentMethodKeys.lists() });
      queryClient.invalidateQueries({ queryKey: paymentMethodKeys.default() });
    },
  });
};

export const useUpdatePaymentMethod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<PaymentMethod>;
    }) => {
      return await makeRequest<PaymentMethod>(
        "PUT",
        `/payments/methods/${id}`,
        data
      );
    },
    onSuccess: (_, { id }) => {
      // Invalidate specific payment method and lists
      queryClient.invalidateQueries({ queryKey: paymentMethodKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: paymentMethodKeys.lists() });
      queryClient.invalidateQueries({ queryKey: paymentMethodKeys.default() });
    },
  });
};

export const useDeletePaymentMethod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      return await makeRequest<{ success: boolean; message: string }>("DELETE", `/payments/methods/${id}`);
    },
    onSuccess: () => {
      // Invalidate payment methods lists and default
      queryClient.invalidateQueries({ queryKey: paymentMethodKeys.lists() });
      queryClient.invalidateQueries({ queryKey: paymentMethodKeys.default() });
    },
  });
};

export const useSetDefaultPaymentMethod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      return await makeRequest<PaymentMethod>("PATCH", `/payments/methods/${id}/default`);
    },
    onSuccess: () => {
      // Invalidate default payment method and lists
      queryClient.invalidateQueries({ queryKey: paymentMethodKeys.default() });
      queryClient.invalidateQueries({ queryKey: paymentMethodKeys.lists() });
    },
  });
};
