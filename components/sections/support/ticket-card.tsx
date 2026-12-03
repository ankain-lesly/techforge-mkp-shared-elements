import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { ticketStatusStyles } from "@/@package/shared/lib/api/support.query";
import { buildLabel, cn, formatDate } from "@/@package/shared/lib/utils";
import type { SupportTicket } from "@/@package/shared/types/schema";

import { Feather, MaterialIcons } from "@expo/vector-icons";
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
  const statusClass = ticketStatusStyles(ticket.status ?? "open");
  // const priorityClass = getPriorityColor(ticket.priority ?? "medium");

  return (
    <Pressable
      onPress={() => onPress()}
      className="px-4 mb-3 rounded-2xl bg-card border border-border/50 overflow-hidden active:opacity-70">
      <View className="p-4 flex-row items-center gap-2">
        {/* Icon */}
        <MaterialIcons
          name={ticket.priority === "high" ? "report-problem" : "check-circle"}
          size={20}
          color={ticket.priority === "high" ? "#ba1a1a" : "#006c49"}
        />
        {/* Body */}
        <View className="ml-3 flex-1 flex-row gap-2 justify-between">
          <View className="items-start">
            <View className="flex-row items-center bg-background-primary px-2 py-0.5 rounded-md">
              <ThemeText className="text-[10px] font-bold text-foreground-muted tracking-wider uppercase">
                {ticket.ticketNumber}
              </ThemeText>
            </View>

            <ThemeText
              className="text-base font-semibold text-foreground mb-1"
              numberOfLines={2}>
              {ticket.subject}
            </ThemeText>

            <ThemeText className="text-xs text-foreground-muted italic">
              {buildLabel(ticket.category ?? "other")}
            </ThemeText>
          </View>
        </View>

        {/* Status */}
        <View className="items-end justify-end">
          <ThemeText className="text-[11px] text-foreground-muted mb-8">
            {formatDate(ticket.createdAt, { time: false })}
          </ThemeText>
          <View className="flex-row gap-4 items-center justify-between mt-auto">
            <View className="flex-row gap-1.5">
              <ThemeText
                className={cn(
                  "px-2.5 py-1 rounded-full border border-border text-[10px] font-bold uppercase tracking-tight",
                  statusClass,
                )}>
                {buildLabel(ticket.status ?? "open")}
              </ThemeText>
              {/* <View className={`px-2.5 py-1 rounded-full border ${priorityClass} border-current/10 flex-row items-center gap-1`}>
              <ThemeText className="text-[10px]">
                {getPriorityIcon(ticket.priority ?? "medium")}
              </ThemeText>
              <ThemeText className="text-[10px] font-bold uppercase tracking-tight">
                {ticket.priority ?? "medium"}
              </ThemeText>
            </View> */}
            </View>

            <View className="flex-row items-center gap-2">
              <ThemeText className="text-[10px]">Details</ThemeText>
              <Feather
                name="chevron-right"
                size={16}
                color={colors.foregroundMuted}
              />
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
