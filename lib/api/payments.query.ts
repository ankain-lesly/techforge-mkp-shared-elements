import {
  makePaginatedRequest,
  makeRequest,
} from "@/@package/shared/lib/api/utils/api-fetch";
import {
  DriverStatus,
  PaymentAccount,
  PaymentMethod,
  Transaction,
} from "@/@package/shared/types/schema";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

// ============= TYPES =============

export interface UserWalletStats {
  balance: number;
  totalEarnings: number;
  totalSpent: number;
  pendingWithdrawals: number;
  currency: string;
}

// // Types for Payment Methods
// export interface PaymentAccount {
//   id: string;
//   name: string;
//   provider: string;
//   currency: string;
//   accountType: string;
//   isActive: boolean;
//   createdAt: string;
//   updatedAt: string;
// }

// export interface PaymentMethod {
//   id: string;
//   userId: string;
//   userType: string;
//   paymentAccountId: string;
//   paymentAccount: PaymentAccount;
//   details: Record<string, any>;
//   isDefault: boolean;
//   verified: boolean;
//   accountType: string;
//   kycStatus: string;
//   status: string;

//   lastUsedAt: string | null;
//   verificationDate: string | null;
//   rejectionReason?: string | null;
//   metadata?: Record<string, any> | null;

//   createdAt: string;
//   updatedAt: string;
// }

export interface Wallet {
  id: string;
  userId: string;
  balance: string;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

// React Query Hooks
export const useGetPaymentMethods = () => {
  return useQuery({
    queryKey: ["payment-methods"],
    queryFn: async () => {
      return await makeRequest<PaymentMethod[]>("GET", "/payments/methods");
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useGetPaymentMethod = (id: string) => {
  return useQuery({
    queryKey: ["payment-method", id],
    queryFn: async () => {
      return await makeRequest<PaymentMethod>("GET", `/payments/methods/${id}`);
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useGetDefaultPaymentMethod = () => {
  return useQuery({
    queryKey: ["payment-method", "default"],
    queryFn: async () => {
      return await makeRequest<PaymentMethod>(
        "GET",
        "/payments/methods/default",
      );
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useAvailablePaymentAccounts = () => {
  return useQuery({
    queryKey: ["payment-method", "accounts"],
    queryFn: async () => {
      return await makeRequest<PaymentAccount[]>(
        "GET",
        "/payments/methods/accounts",
      );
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
        data,
      );
    },
    onSuccess: () => {
      // Invalidate and refetch payment methods
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
      queryClient.invalidateQueries({
        queryKey: ["payment-method", "default"],
      });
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
        data,
      );
    },
    onSuccess: (_, { id }) => {
      // Invalidate specific payment method and lists
      queryClient.invalidateQueries({ queryKey: ["payment-method", id] });
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
      queryClient.invalidateQueries({
        queryKey: ["payment-method", "default"],
      });
    },
  });
};

export const useDeletePaymentMethod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      return await makeRequest<{ success: boolean; message: string }>(
        "DELETE",
        `/payments/methods/${id}`,
      );
    },
    onSuccess: () => {
      // Invalidate payment methods lists and default
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
      queryClient.invalidateQueries({
        queryKey: ["payment-method", "default"],
      });
    },
  });
};

export const useSetDefaultPaymentMethod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      return await makeRequest<PaymentMethod>(
        "PATCH",
        `/payments/methods/${id}/default`,
      );
    },
    onSuccess: () => {
      // Invalidate default payment method and lists
      queryClient.invalidateQueries({
        queryKey: ["payment-method", "default"],
      });
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
    },
  });
};

// ===========================
// PAYMENT TRANSACTIONS
// ===========================

/** Transaction filter stats from GET /payments/transactions/stats */
export interface TransactionFilterStats {
  byType: Record<string, number>;
  byStatus: Record<string, number>;
}

export const useGetTransactionStats = (filter = "") => {
  return useQuery({
    queryKey: ["transaction-stats", filter].filter(Boolean),
    queryFn: async () => {
      return await makeRequest<TransactionFilterStats>(
        "GET",
        `/payments/transactions/stats${filter ? `?${filter}` : ""}`,
      );
    },
  });
};

// Get transactions
export const useGetTransactions = (filter = "") => {
  return useQuery({
    queryKey: ["transactions", filter],
    queryFn: async () => {
      return await makeRequest<Transaction[]>(
        "GET",
        `/payments/transactions${filter ? `?${filter}` : ""}`,
      );
    },
  });
};

// Infinite scroll hook for transactions
export const useGetTransactionsInfinite = (filters: string) => {
  return useInfiniteQuery({
    queryKey: ["transactions-infinite", filters],
    queryFn: async ({ pageParam }) =>
      await makePaginatedRequest<Transaction[]>(
        `/payments/transactions?${filters}&page=${pageParam}`,
      ),
    // Return previous page number if there is one, otherwise undefined
    getPreviousPageParam: (firstPage) =>
      firstPage.meta.hasPrevPage ? firstPage.meta.page - 1 : undefined,
    // Return next page number if there is one, otherwise undefined
    getNextPageParam: (lastPage) =>
      lastPage.meta.hasNextPage ? lastPage.meta.page + 1 : undefined,
    // Initial Page
    initialPageParam: 0,
  });
};

// Get wallet stats (for customers/drivers)
export const useGetWalletStats = () => {
  return useQuery({
    queryKey: ["wallet-stats"],
    queryFn: async () => {
      return await makeRequest<UserWalletStats>(
        "GET",
        "/payments/wallet/stats",
      );
    },
  });
};

// Withdrawal interfaces
interface WithdrawalRequest {
  amount: string;
  paymentMethod?: string;
}

interface WithdrawalResponse {
  success: boolean;
  message: string;
  transactionId?: string;
  status?: string;
  transaction?: Transaction;
}

// Request Withdraw
export const useRequestWithdrawal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: WithdrawalRequest) => {
      return await makeRequest<WithdrawalResponse>(
        "POST",
        `/payments/wallet/withdraw`,
        data,
      );
    },
    onSuccess: () => {
      // Invalidate and refetch wallet stats and transactions
      queryClient.invalidateQueries({ queryKey: ["wallet-stats"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["transaction-stats"] });
    },
  });
};

// Request Withdraw Status (for polling)
export const useWithdrawRequestStatus = () => {
  return useMutation({
    mutationFn: async (txId: string) =>
      await makeRequest<WithdrawalResponse>(
        "GET",
        `/payments/wallet/withdraw/${txId}/status`,
      ),
  });
};

export const useGetPayouts = (filter?: string) => {
  return useQuery({
    queryKey: ["payouts", filter].filter(Boolean),
    queryFn: async () => {
      return await makeRequest<Transaction[]>(
        "GET",
        `/payments/transactions?${filter}`,
      );
    },
  });
};

interface StatsPeriod {
  deliveries: number;
  earnings: number;
  totalOrderValue: number;
  commissionPaid: number;
}

// interface Analytics {
//   averageOrderValue: number;
//   averageDailyEarnings: number;
//   completionRate: number;
//   lastDeliveryDate: Date | null;
// }

interface DriverAnalytics {
  rating: number;
  points: number;
  wallet: Wallet;
  today: StatsPeriod;
  allTime: StatsPeriod;
  state: DriverStatus;
  // analytics: Analytics;
}

export const useGetDriverStats = () => {
  return useQuery({
    queryKey: ["stats-stats"],
    queryFn: async () => {
      return await makeRequest<DriverAnalytics>("GET", "/drivers/stats");
    },
  });
};
