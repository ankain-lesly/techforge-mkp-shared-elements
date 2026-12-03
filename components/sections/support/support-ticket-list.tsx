import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { ScreenEmptyState } from "@/@package/shared/components/ui/screen-empty-state";
import { ScreenErrorState } from "@/@package/shared/components/ui/screen-error-state";
import { ScreenLoadingState } from "@/@package/shared/components/ui/screen-loading-state";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import {
  SupportStats,
  SupportTicketFilters,
  useGetSupportStats,
  useGetTickets,
} from "@/@package/shared/lib/api/support.query";
import { cn, toQueryParams } from "@/@package/shared/lib/utils";
import { TicketStatus } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo } from "react";
import { FlatList, Pressable, RefreshControl, View } from "react-native";
import CreateTicketModal from "../../modal/create-ticket-modal";
import { TicketCard } from "./ticket-card";

type StatTone = "primary" | "warning" | "success" | "muted";

const STAT_ITEMS: {
  key: keyof SupportStats;
  label: string;
  status: TicketStatus;
  icon: keyof typeof Feather.glyphMap;
  tone: StatTone;
}[] = [
    {
      key: "open",
      label: "Open",
      status: "open",
      icon: "inbox",
      tone: "primary",
    },
    {
      key: "inProgress",
      label: "Active",
      status: "in_progress",
      icon: "clock",
      tone: "warning",
    },
    {
      key: "resolved",
      label: "Resolved",
      status: "resolved",
      icon: "check-circle",
      tone: "success",
    },
    {
      key: "closed",
      label: "Closed",
      status: "closed",
      icon: "archive",
      tone: "muted",
    },
  ];

const TONE_BG: Record<StatTone, string> = {
  primary: "bg-primary/10",
  warning: "bg-warning/15",
  success: "bg-success/15",
  muted: "bg-foreground-muted/15",
};

function toneIconColor(
  tone: StatTone,
  colors: ReturnType<typeof useThemeColor>["colors"],
): string {
  switch (tone) {
    case "primary":
      return colors.primary;
    case "warning":
      return colors.warning;
    case "success":
      return colors.success;
    default:
      return colors.foregroundMuted;
  }
}

/**
 * Premium stats strip — renders only counts with a value.
 * When `onSelect` is provided each card becomes a toggleable status filter
 * (tapping the active card clears the filter back to all).
 */
function TicketStatsStrip({
  stats,
  className,
  activeStatus,
  onSelect,
}: {
  stats?: SupportStats;
  className?: string;
  activeStatus?: string;
  onSelect?: (status: TicketStatus) => void;
}) {
  const { colors } = useThemeColor();

  const items = STAT_ITEMS.map((item) => ({
    ...item,
    value: Number(stats?.[item.key] ?? 0),
  })).filter((item) => item.value > 0);

  if (!items.length) return null;

  const selectable = !!onSelect;

  return (
    <View className={cn("flex-row gap-2", className)}>
      {items.map((item) => {
        const isActive = selectable && activeStatus === item.status;
        return (
          <Pressable
            key={item.key}
            disabled={!selectable}
            onPress={() => onSelect?.(item.status)}
            className={cn(
              "flex-1 rounded-2xl border p-3 gap-2",
              isActive
                ? "bg-primary border-primary"
                : "bg-card border-border active:opacity-70",
            )}>
            <View className="flex-row items-center gap-2">
              <View
                className={cn(
                  "w-8 h-8 rounded-full items-center justify-center",
                  isActive ? "bg-white/20" : TONE_BG[item.tone],
                )}>
                <Feather
                  name={item.icon}
                  size={15}
                  color={
                    isActive ? "#ffffff" : toneIconColor(item.tone, colors)
                  }
                />
              </View>
              <ThemeText
                className={cn(
                  "text-[12px]",
                  isActive ? "text-white/80" : "text-foreground-muted",
                )}>
                {item.label}
              </ThemeText>
            </View>
            <View>
              <ThemeText
                className={cn(
                  "text-2xl font-bold leading-none",
                  isActive ? "text-white" : "text-foreground",
                )}>
                {item.value}
              </ThemeText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * Support tickets list — stats, filter, create ticket, list.
 * Purpose: View and open support conversations. Primary: tap ticket → thread.
 */
export default function SupportTicketList({
  filters = {},
  onlyShowAvailable = false,
  onFiltersChange,
}: {
  onlyShowAvailable?: boolean;
  filters?: SupportTicketFilters;
  onFiltersChange?: (filters: SupportTicketFilters) => void;
}) {
  const { colors } = useThemeColor();
  const router = useRouter();
  const modal = useLeeModal();

  const handleSelectStatus = useCallback(
    (status: TicketStatus) => {
      onFiltersChange?.({
        ...filters,
        priority: undefined,
        status: filters.status === status ? undefined : status,
      });
    },
    [filters, onFiltersChange],
  );

  const {
    data: ticketsRes,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetTickets(useMemo(() => toQueryParams(filters), [filters]));
  const { data: stats, refetch: refetchStats } = useGetSupportStats();

  const tickets = ticketsRes?.pages?.flatMap((p) => p.data ?? []) ?? [];

  const handleRefresh = useCallback(() => {
    refetch();
    refetchStats();
  }, [refetch, refetchStats]);

  const handleCreateTicket = useCallback(() => {
    modal.show({
      component: CreateTicketModal,
      presentation: "bottomFullScreen",
      onComplete: async (payload: any) => {
        refetch();
      },
    });
  }, [modal, refetch]);

  const handleTicketPress = (ticketId: string) =>
    router.push(`/(drawer)/support/tickets/${ticketId}`);

  if (!tickets.length && onlyShowAvailable) return null;

  return (
    <>
      <FlatList
        data={tickets}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingBottom: 120,
          paddingHorizontal: 24,
          paddingTop: 14,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={handleRefresh}
            tintColor={colors.foregroundMuted}
          />
        }
        ListHeaderComponent={
          <TicketStatsStrip
            stats={stats}
            className="pb-4"
            activeStatus={filters.status}
            onSelect={onFiltersChange ? handleSelectStatus : undefined}
          />
        }
        renderItem={({ item }) => (
          <TicketCard
            ticket={item}
            onPress={() => handleTicketPress(item.id)}
          />
        )}
        ListEmptyComponent={
          isLoading ? (
            <ScreenLoadingState minHeight={280} />
          ) : isError ? (
            <ScreenErrorState
              title="Couldn't load tickets"
              description="We couldn't load your support tickets. Pull to refresh or try again."
              onRetry={handleRefresh}
            />
          ) : (
            <ScreenEmptyState
              icon="message-circle"
              useIllustration={false}
              title="No tickets yet"
              description="Create a ticket and our support team will help you out."
              action={{ label: "New ticket", onPress: handleCreateTicket }}
            />
          )
        }
      />
    </>
  );
}

/**
 * Support tickets list — stats, filter, create ticket, list.
 * Purpose: View and open support conversations. Primary: tap ticket → thread.
 */
export function SupportTicketListMin({
  filters = {},
}: {
  filters?: SupportTicketFilters;
}) {
  const router = useRouter();

  const { data: ticketsRes, refetch } = useGetTickets(toQueryParams(filters));
  const { data: stats, refetch: refetchStats } = useGetSupportStats();

  const tickets = ticketsRes?.pages?.flatMap((p) => p.data ?? []) ?? [];

  useFocusEffect(
    useCallback(() => {
      refetch();
      refetchStats();
    }, [refetch, refetchStats]),
  );

  const handleTicketPress = useCallback(
    (ticketId: string) => router.push(`/(drawer)/support/tickets/${ticketId}`),
    [router],
  );

  if (!tickets.length) return null;

  return (
    <View className="px-6 mt-10">
      <ThemeText className="text-2xl font-medium text-foreground mb-2">
        Your support tickets
      </ThemeText>
      <ThemeText className="text-foreground-muted mb-6 leading-5">
        This list shows your original submissions from the last 6 months.
        Replies are sent by email.
      </ThemeText>

      <TicketStatsStrip stats={stats} className="mb-4" />
      {tickets.map((item, idx) => (
        <TicketCard
          key={idx}
          ticket={item}
          onPress={() => handleTicketPress(item.id)}
        />
      ))}
    </View>
  );
}
