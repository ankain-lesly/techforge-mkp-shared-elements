import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomHeader } from "@/@package/shared/components/ui/custom-header";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import {
  ticketStatusStyles,
  useAddTicketMessage,
  useCloseTicket,
  useGetTicketDetails,
  useGetTicketMessages,
} from "@/@package/shared/lib/api/support.query";
import { LToast } from "@/@package/shared/lib/toast-config";
import { buildLabel, cn, formatDate } from "@/@package/shared/lib/utils";
import type { SupportMessage } from "@/@package/shared/types/schema";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { AppState, AppStateStatus, View } from "react-native";
import { MessageInput } from "./message-input";
import { TicketThread } from "./ticket-thread";

/**
 * Ticket thread — messages + send + close ticket.
 * Polls messages every 10s only when screen focused and app in foreground (Phase 4).
 */
export default function SupportTicketThreadDetails() {
  const modal = useLeeModal();
  const { id } = useLocalSearchParams<{ id: string }>();
  const ticketId = id ?? "";

  const [isFocused, setIsFocused] = useState(true);
  const [appState, setAppState] = useState<AppStateStatus>(
    AppState.currentState,
  );
  const isActive = isFocused && appState === "active";

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => setIsFocused(false);
    }, []),
  );
  useEffect(() => {
    const sub = AppState.addEventListener("change", setAppState);
    return () => sub.remove();
  }, []);

  const { data: ticket } = useGetTicketDetails(ticketId);
  const {
    data: messagesRes,
    isLoading,
    refetch,
  } = useGetTicketMessages(ticketId, {
    refetchInterval: isActive ? 10000 : false,
  });
  const addMessage = useAddTicketMessage();
  const closeTicket = useCloseTicket();

  const messages: SupportMessage[] = Array.isArray(messagesRes?.data)
    ? messagesRes.data
    : ((messagesRes?.data as any)?.data ?? []);

  const handleSendMessage = useCallback(
    async (message: string) => {
      try {
        await addMessage.mutateAsync({ ticketId, message });
        LToast.success("Message delivered.");
        refetch();
      } catch {
        LToast.error("Could not send message.");
      }
    },
    [ticketId, addMessage, refetch],
  );

  const handleCloseTicket = useCallback(() => {
    const isResolved = ticket?.status === "resolved";

    modal.confirm({
      title: isResolved ? "Close ticket?" : "Close without resolution?",
      message: isResolved
        ? "This will mark the ticket as closed. You can still view the conversation."
        : "This ticket is not resolved yet. Closing it will end the conversation, but you can still view it later.",
      confirmText: isResolved ? "Close ticket" : "Close anyway",
      onConfirm: async () => {
        try {
          await closeTicket.mutateAsync(ticketId);
          LToast.success("Ticket closed.");
        } catch {
          LToast.error("Could not close ticket.");
        }
      },
    });
  }, [modal, closeTicket, ticketId, ticket?.status]);

  const canReply = !["closed", "cancelled"].includes(ticket?.status ?? "");
  const canClose = !["closed", "cancelled"].includes(ticket?.status ?? "");

  return (
    <View className="flex-1 bg-background">
      <CustomHeader
        back
        title="Support Messages"
        showDrawerButton={false}
        topInsets
      />
      <View className="flex-1">
        {ticket && (
          <View className="px-4 py-4 border-b border-border bg-card">
            <View className="flex-row items-center justify-between mb-1">
              <View className="flex-row items-center bg-background-primary px-2 py-0.5 rounded-md">
                <ThemeText className="text-[10px] font-bold text-foreground-muted tracking-wider uppercase">
                  {ticket.ticketNumber}
                </ThemeText>
              </View>
              <ThemeText className="text-[11px] text-foreground-muted">
                {formatDate(ticket.createdAt)}
              </ThemeText>
            </View>

            <ThemeText className="text-xl font-bold text-foreground mb-1">
              {ticket.subject}
            </ThemeText>
            <ThemeText className="text-sm text-foreground-muted mb-4">
              {buildLabel(ticket.category)}
            </ThemeText>

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center justify-around flex-wrap gap-2">
                <View>
                  <ThemeText
                    className={cn(
                      "px-5 py-2 rounded-full text-xs font-bold uppercase",
                      ticketStatusStyles(ticket.status ?? "open"),
                    )}>
                    {buildLabel(ticket.status ?? "open")}
                  </ThemeText>
                </View>
                {ticket.priority ? (
                  <View className="px-5 py-2 rounded-full bg-foreground-muted/10 items-center justify-center">
                    <ThemeText className="text-xs font-bold uppercase text-foreground-muted">
                      {buildLabel(ticket.priority ?? "low")}
                    </ThemeText>
                  </View>
                ) : null}
              </View>
              {canClose && (
                <Button
                  text="Close"
                  variant="outline"
                  size="sm"
                  onPress={handleCloseTicket}
                  disabled={closeTicket.isPending}
                  leftIcon="check-circle"
                  className="min-h-9 px-4 rounded-full"
                />
              )}
            </View>

            <View className="mt-4 pt-4 border-t border-border/50">
              <ThemeText className="text-[10px] font-bold text-foreground-muted uppercase tracking-widest mb-2">
                Original request
              </ThemeText>
              <ThemeText className="text-sm text-foreground leading-5">
                {ticket.description}
              </ThemeText>
            </View>
          </View>
        )}
        <View className="flex-1">
          <TicketThread messages={messages} isLoading={isLoading} />
        </View>
        {canReply && (
          <MessageInput
            onSend={handleSendMessage}
            disabled={addMessage.isPending}
          />
        )}
      </View>
    </View>
  );
}
