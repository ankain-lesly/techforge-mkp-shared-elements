import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { Transaction, Wallet } from "@/@package/shared/types/schema";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useGetPayouts = (filter?: string) => {
  return useQuery({
    queryKey: ["payouts"],
    queryFn: async () => {
      return await makeRequest<Transaction[]>("GET", `/payments/transactions${filter ? `?${filter}` : ''}`);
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
  wallet: Wallet;
  today: StatsPeriod;
  allTime: StatsPeriod;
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

// Withdrawal interfaces
interface WithdrawalRequest {
  amount: string;
  paymentMethodId?: string;
}

interface WithdrawalResponse {
  success: boolean;
  message: string;
  transactionId?: string;
  status?: string;
}

// Withdrawal mutation
export const useRequestWithdrawal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      data: WithdrawalRequest
    ): Promise<WithdrawalResponse> => {
      return await makeRequest<WithdrawalResponse>(
        "POST",
        "/payments/wallet/withdraw",
        data
      );
    },
    onSuccess: () => {
      // Invalidate and refetch driver stats to update balance
      queryClient.invalidateQueries({ queryKey: ["stats-stats"] });
      queryClient.invalidateQueries({ queryKey: ["payouts"] });
    },
  });
};
