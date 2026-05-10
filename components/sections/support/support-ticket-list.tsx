import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import {
  SupportTicketFilters,
  useGetSupportStats,
  useGetTickets,
} from "@/@package/shared/lib/api/support.query";
import { toQueryParams } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import CreateTicketModal from "../../modal/create-ticket-modal";
import { TicketCard } from "./ticket-card";

/**
 * Support tickets list — stats, filter, create ticket, list.
 * Purpose: View and open support conversations. Primary: tap ticket → thread.
 */
export default function SupportTicketList({
  filters = {},
  onlyShowAvailable = false,
}: {
  onlyShowAvailable?: boolean,
  filters?: SupportTicketFilters;
}) {
  const { colors } = useThemeColor();
  const router = useRouter();
  const modal = useLeeModal();

  const {
    data: ticketsRes,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetTickets(toQueryParams(filters));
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

  const handleTicketPress = useCallback(
    (ticketId: string) => router.push(`/(drawer)/support/${ticketId}`),
    [router],
  );

  if (!tickets.length && onlyShowAvailable) return null

  return (
    <>
      <FlatList
        data={tickets}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 120, paddingTop: 14 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={handleRefresh}
            tintColor={colors.foregroundMuted}
          />
        }
        ListHeaderComponent={
          <View className="px-4 pb-4">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row gap-2">
                <View className="rounded-xl flex-1 bg-background-primary px-4 py-2">
                  <ThemeText className="text-xs text-foreground-muted">
                    Open
                  </ThemeText>
                  <ThemeText className="text-lg font-semibold text-foreground">
                    {stats?.open || 0}
                  </ThemeText>
                </View>
                <View className="rounded-xl flex-1 bg-background-primary px-4 py-2">
                  <ThemeText className="text-xs text-foreground-muted">
                    In Progress
                  </ThemeText>
                  <ThemeText className="text-lg font-semibold text-foreground">
                    {stats?.inProgress || 0}
                  </ThemeText>
                </View>
                <View className="rounded-xl flex-1 bg-background-primary px-4 py-2">
                  <ThemeText className="text-xs text-foreground-muted">
                    Resolved
                  </ThemeText>
                  <ThemeText className="text-lg font-semibold text-foreground">
                    {stats?.resolved || 0}
                  </ThemeText>
                </View>
                <View className="rounded-xl flex-1 bg-background-primary px-4 py-2">
                  <ThemeText className="text-xs text-foreground-muted">
                    Closed
                  </ThemeText>
                  <ThemeText className="text-lg font-semibold text-foreground">
                    {stats?.closed || 0}
                  </ThemeText>
                </View>
              </View>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <TicketCard
            ticket={item}
            onPress={() => handleTicketPress(item.id)}
          />
        )}
        ListEmptyComponent={
          !isLoading ? (
            <View className="items-center gap-4 py-16 px-6">
              {isError ? (
                <>
                  <View className="w-14 h-14 rounded-full bg-destructive/10 items-center justify-center">
                    <Feather
                      name="alert-circle"
                      size={28}
                      color={colors.destructive}
                    />
                  </View>
                  <ThemeText className="text-sm text-foreground-muted text-center">
                    Failed to load tickets.
                  </ThemeText>
                  <Button
                    text="Retry"
                    variant="outline"
                    onPress={handleRefresh}
                    size="sm"
                  />
                </>
              ) : (
                <>
                  <View className="w-16 h-16 rounded-full bg-background-primary items-center justify-center">
                    <Feather
                      name="message-circle"
                      size={28}
                      color={colors.foregroundMuted}
                    />
                  </View>
                  <ThemeText className="text-base font-medium text-foreground text-center">
                    No tickets yet
                  </ThemeText>
                  <ThemeText className="text-sm text-foreground-muted text-center">
                    Create a ticket to get help.
                  </ThemeText>
                  <Button
                    text="New ticket"
                    onPress={handleCreateTicket}
                    size="sm"
                  />
                </>
              )}
            </View>
          ) : null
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
  const { colors } = useThemeColor();
  const router = useRouter();
  const modal = useLeeModal();

  const {
    data: ticketsRes,
    refetch,
  } = useGetTickets(toQueryParams(filters));
  const { data: stats, refetch: refetchStats } = useGetSupportStats();

  const tickets = ticketsRes?.pages?.flatMap((p) => p.data ?? []) ?? [];

  useFocusEffect(
    useCallback(() => {
      refetch()
      refetchStats()
    }, []))


  const handleTicketPress = useCallback(
    (ticketId: string) => router.push(`/(drawer)/support/${ticketId}`),
    [router],
  );

  if (!tickets.length) return null

  return (
    <View className="px-6 mt-10">
      <ThemeText className="text-2xl font-medium text-foreground mb-2">
        Your support tickets
      </ThemeText>
      <ThemeText className="text-foreground-muted mb-6 leading-5">
        This list shows your original submissions from the last 6 months.
        Replies are sent by email.
      </ThemeText>

      <View className="">
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row gap-2">
            <View className="bg-card rounded-xl flex-1 px-4 py-2">
              <ThemeText className="text-xs text-foreground-muted">
                Open
              </ThemeText>
              <ThemeText className="text-lg font-semibold text-foreground">
                {stats?.open || 0}
              </ThemeText>
            </View>
            <View className="bg-card rounded-xl flex-1 px-4 py-2">
              <ThemeText className="text-xs text-foreground-muted">
                In Progress
              </ThemeText>
              <ThemeText className="text-lg font-semibold text-foreground">
                {stats?.inProgress || 0}
              </ThemeText>
            </View>
            <View className="bg-card rounded-xl flex-1 px-4 py-2">
              <ThemeText className="text-xs text-foreground-muted">
                Resolved
              </ThemeText>
              <ThemeText className="text-lg font-semibold text-foreground">
                {stats?.resolved || 0}
              </ThemeText>
            </View>
            <View className="bg-card rounded-xl flex-1 px-4 py-2">
              <ThemeText className="text-xs text-foreground-muted">
                Closed
              </ThemeText>
              <ThemeText className="text-lg font-semibold text-foreground">
                {stats?.closed || 0}
              </ThemeText>
            </View>
          </View>
        </View>
      </View>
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
