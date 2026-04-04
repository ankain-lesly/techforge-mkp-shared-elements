import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import {
  formatStatus,
  getCategoryName,
  getPriorityColor,
  getPriorityIcon,
  getStatusColor,
} from "@/@package/shared/lib/api/support.query";
import { formatDate } from "@/@package/shared/lib/utils";
import type { SupportTicket } from "@/@package/shared/types/schema";

import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, View } from "react-native";

interface TicketCardProps {
  ticket: SupportTicket;
  onPress: () => void;
}

/**
 * Support ticket list item — category, subject, status, priority, date.
 */
export function TicketCard({ ticket, onPress }: TicketCardProps) {
  const { colors } = useThemeColor();
  const statusClass = getStatusColor(ticket.status ?? "open");
  const priorityClass = getPriorityColor(ticket.priority ?? "medium");

  return (
    <Pressable
      onPress={() => onPress()}
      className="mx-4 mb-3 rounded-2xl bg-card border border-border/50 overflow-hidden active:opacity-70">
      <View className="p-4">
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center bg-background-primary px-2 py-0.5 rounded-md">
            <ThemeText className="text-[10px] font-bold text-foreground-muted tracking-wider uppercase">
              {ticket.ticketNumber}
            </ThemeText>
          </View>
          <ThemeText className="text-[11px] text-foreground-muted">
            {formatDate(ticket.createdAt)}
          </ThemeText>
        </View>

        <ThemeText className="text-base font-semibold text-foreground mb-1" numberOfLines={1}>
          {ticket.subject}
        </ThemeText>

        <ThemeText className="text-xs text-foreground-muted mb-3 italic">
          {getCategoryName(ticket.category ?? "other")}
        </ThemeText>

        <View className="flex-row items-center justify-between mt-auto">
          <View className="flex-row gap-1.5">
            <View className={`px-2.5 py-1 rounded-full border ${statusClass} border-transparent`}>
              <ThemeText className="text-[10px] font-bold uppercase tracking-tight">
                {formatStatus(ticket.status ?? "open")}
              </ThemeText>
            </View>
            <View className={`px-2.5 py-1 rounded-full border ${priorityClass} border-current/10 flex-row items-center gap-1`}>
              <ThemeText className="text-[10px]">
                {getPriorityIcon(ticket.priority ?? "medium")}
              </ThemeText>
              <ThemeText className="text-[10px] font-bold uppercase tracking-tight">
                {ticket.priority ?? "medium"}
              </ThemeText>
            </View>
          </View>

          <View className="flex-row items-center">
            <Feather name="chevron-right" size={16} color={colors.foregroundMuted} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}
