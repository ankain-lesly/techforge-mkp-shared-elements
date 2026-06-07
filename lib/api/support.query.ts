import {
  makePaginatedRequest,
  makeRequest,
} from "@/@package/shared/lib/api/utils/api-fetch";
import {
  SupportMessage,
  SupportTicket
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
  deliveryId?: string;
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
    refetchInterval: refetchInterval ?? false,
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
    onSuccess: (_data, ticketId) => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["ticket", ticketId] });
      queryClient.invalidateQueries({ queryKey: ["support-stats"] });
    },
  });
};

export function ticketStatusStyles(status: string): string {
  switch (status) {
    case "open":
      return "bg-primary/15 text-primary";
    case "in_progress":
      return "bg-warning/15 text-warning";
    case "resolved":
      return "bg-success/15 text-success";
    case "closed":
      return "bg-foreground-muted/15 text-foreground-muted";
    case "cancelled":
      return "bg-destructive/15 text-destructive";
    default:
      return "bg-foreground-muted/15 text-foreground-muted";
  }
}

export function formatMessageTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Support ticket categories for drivers
 */
export const DRIVER_TICKET_CATEGORIES = [
  { value: "delivery_issues", label: "Active delivery" },
  { value: "payment_problems", label: "Earnings & payouts" },
  { value: "app_technical_issues", label: "GPS / app issues" },
  { value: "account_issues", label: "Account & documents" },
  { value: "feedback_suggestion", label: "Feedback" },
  { value: "general_inquiry", label: "General" },
  { value: "other", label: "Other" },
];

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
