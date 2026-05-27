import {
  makePaginatedRequest,
  makeRequest,
} from "@/@package/shared/lib/api/utils/api-fetch";
import {
  SupportMessage,
  SupportTicket,
  TicketPriority,
} from "@/@package/shared/types/schema";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

// ============= TYPES =============

export interface SupportStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
  byCategory: Record<string, number>;
  byPriority: Record<string, number>;
}

export interface SupportTicketFilters {
  status?: string;
  priority?: string;
  category?: string;
  page?: number;
  limit?: number;
}

export interface CreateTicketInput {
  category: string;
  subject: string;
  description: string;
  priority?: string;
  attachments?: string[];
  orderId?: string;
  vendorId?: string;
}

// ============= QUERY HOOKS =============

/**
 * Get support tickets for a vendor
 */
export const useGetTickets = (filters = "") => {
  return useInfiniteQuery({
    queryKey: ["tickets", filters].filter(Boolean),
    queryFn: async ({ pageParam }) => {
      const sep = filters ? "&" : "";

      return await makePaginatedRequest<SupportTicket[]>(
        `/support/tickets?${filters}${sep}page=${pageParam}`,
      );
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const meta = lastPage?.meta;
      if (!meta?.hasNextPage) return undefined;
      return (meta.page ?? 0) + 1;
    },
    // enabled: !!vendorId,
  });
};

/**
 * Get a single ticket by ID
 */
export const useGetTicketDetails = (ticketId: string) => {
  return useQuery({
    queryKey: ["ticket", ticketId],
    queryFn: async () => {
      return await makeRequest<SupportTicket>(
        "GET",
        `/support/tickets/${ticketId}`,
      );
    },
    enabled: !!ticketId,
  });
};

export interface UseGetTicketMessagesOptions {
  /** Poll interval in ms when screen is active. Use 0 or false to disable. Default 10000. */
  refetchInterval?: number | false;
}

/**
 * Get ticket messages (conversation).
 * Pass refetchInterval from screen (e.g. isActive ? 10000 : false) for battery-friendly polling.
 */
export const useGetTicketMessages = (
  ticketId: string,
  options: UseGetTicketMessagesOptions = {},
) => {
  const { refetchInterval = 10000 } = options;
  return useQuery({
    queryKey: ["ticket-messages", ticketId],
    queryFn: async () => {
      return await makePaginatedRequest<SupportMessage>(
        `/support/tickets/${ticketId}/messages`,
      );
    },
    enabled: !!ticketId,
    // refetchInterval: refetchInterval ?? false,
  });
};

/**
 * Get vendor support statistics
 */
export const useGetSupportStats = (filter = "") => {
  return useQuery({
    queryKey: ["support-stats", filter].filter(Boolean),
    queryFn: async () => {
      return await makeRequest<SupportStats>("GET", `/support/stats?${filter}`);
    },
    // enabled: !!vendorId,
  });
};

// ============= MUTATION HOOKS =============

/**
 * Create a new support ticket
 */
export const useCreateTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateTicketInput) =>
      await makeRequest<SupportTicket>("POST", `/support/tickets`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["support-stats"] });
    },
  });
};

/**
 * Add a message to a ticket
 */
export const useAddTicketMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { ticketId: string; message: string }) =>
      await makeRequest<SupportMessage>(
        "POST",
        `/support/tickets/${payload.ticketId}/messages`,
        { message: payload.message },
      ),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["ticket-messages", variables.ticketId],
      });
      queryClient.invalidateQueries({
        queryKey: ["ticket", variables.ticketId],
      });
    },
  });
};

/**
 * Update ticket status/priority
 */
export const useUpdateTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      ticketId,
      ...payload
    }: {
      ticketId: string;
      status?: string;
      priority?: string;
    }) =>
      await makeRequest<SupportTicket>(
        "PATCH",
        `/support/tickets/${ticketId}`,
        payload,
      ),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({
        queryKey: ["ticket", variables.ticketId],
      });
      queryClient.invalidateQueries({ queryKey: ["support-stats"] });
    },
  });
};

/**
 * Close a ticket
 */
export const useCloseTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ticketId: string) =>
      await makeRequest<SupportTicket>(
        "PATCH",
        `/support/tickets/${ticketId}/close`,
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["support-stats"] });
    },
  });
};

// ============= HELPER FUNCTIONS =============

/**
 * Get priority color class
 */
export const getPriorityColor = (priority: TicketPriority): string => {
  switch (priority) {
    case "urgent":
      return "text-red-600 bg-red-50 border-red-200";
    case "high":
      return "text-orange-600 bg-orange-50 border-orange-200";
    case "medium":
      return "text-yellow-600 bg-yellow-50 border-yellow-200";
    case "low":
      return "text-blue-600 bg-blue-50 border-blue-200";
    default:
      return "text-gray-600 bg-gray-50 border-gray-200";
  }
};

/**
 * Get priority icon
 */
export const getPriorityIcon = (priority: string): string => {
  return PRIORITY_LEVELS.find((p) => p.value === priority)?.icon ?? "📝";
};

/**
 * Get status color class
 */
export const getStatusColor = (status: string): string => {
  switch (status) {
    case "open":
      return "bg-blue-100 text-blue-800";
    case "in_progress":
      return "bg-yellow-100 text-yellow-800";
    case "resolved":
      return "bg-green-100 text-green-800";
    case "closed":
      return "bg-gray-100 text-gray-800";
    case "cancelled":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

/**
 * Format status text
 */
export const formatStatus = (status: string): string => {
  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

/**
 * Get category display name
 */
// export const getCategoryName = (category: string): string => {
//   const categories: Record<string, string> = {
//     payment_problems: "Payment Issues",
//     app_technical_issues: "Technical Issues",
//     vendor_onboarding: "Onboarding Help",
//     account_issues: "Account Problems",
//     feedback_suggestion: "Feedback & Suggestions",
//     delivery_issues: "Delivery Problems",
//     order_problems: "Order Issues",
//     general_inquiry: "General Inquiry",
//     other: "Other",
//   };
//   return categories[category] || category;
// };

/**
 * Support ticket categories for vendors
 */
export const VENDOR_TICKET_CATEGORIES = [
  { value: "payment_problems", label: "Payment Issues" },
  { value: "app_technical_issues", label: "Technical Issues" },
  { value: "vendor_onboarding", label: "Onboarding Help" },
  { value: "account_issues", label: "Account Problems" },
  { value: "order_problems", label: "Order Issues" },
  { value: "delivery_issues", label: "Delivery Problems" },
  { value: "feedback_suggestion", label: "Feedback & Suggestions" },
  { value: "general_inquiry", label: "General Inquiry" },
  { value: "other", label: "Other" },
];

/**
 * Priority levels
 */
export const PRIORITY_LEVELS = [
  { value: "low", label: "Low", icon: "📝" },
  { value: "medium", label: "Medium", icon: "⚠️" },
  { value: "high", label: "High", icon: "🔥" },
  { value: "urgent", label: "Urgent", icon: "🚨" },
];
