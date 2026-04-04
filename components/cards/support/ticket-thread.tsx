import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import type { SupportMessage } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { FlatList, ListRenderItem, View } from "react-native";

interface TicketThreadProps {
  messages: SupportMessage[];
  isLoading?: boolean;
  ListFooterComponent?: React.ReactElement | null;
}

function formatTime(s: string) {
  const d = new Date(s);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

/**
 * Chat-style message list — vendor messages aligned right, staff left.
 */
export function TicketThread({
  messages,
  isLoading,
  ListFooterComponent,
}: TicketThreadProps) {
  const { colors } = useThemeColor();

  const renderItem: ListRenderItem<SupportMessage> = ({ item }) => {
    const isVendor = !item.isFromStaff;
    return (
      <View
        className={`mb-3 ${isVendor ? "items-end" : "items-start"}`}>
        <View
          className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
            isVendor ? "bg-primary" : "bg-background-primary"
          }`}>
          <ThemeText
            className={`text-[11px] font-medium mb-1 ${
              isVendor ? "text-white/80" : "text-foreground-muted"
            }`}>
            {item.authorName}
          </ThemeText>
          <ThemeText
            className={`text-base ${isVendor ? "text-white" : "text-foreground"}`}>
            {item.message}
          </ThemeText>
          <ThemeText
            className={`text-[10px] mt-1 ${
              isVendor ? "text-white/70" : "text-foreground-muted"
            }`}>
            {formatTime(item.createdAt)}
          </ThemeText>
        </View>
      </View>
    );
  };

  return (
    <FlatList
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 24 }}
      ListFooterComponent={ListFooterComponent}
      ListEmptyComponent={
        !isLoading && messages.length === 0 ? (
          <View className="items-center py-12">
            <Feather name="message-circle" size={40} color={colors.foregroundMuted} />
            <ThemeText className="text-sm text-foreground-muted mt-2">No messages yet</ThemeText>
            <ThemeText className="text-xs text-foreground-muted">Send a message to start the conversation.</ThemeText>
          </View>
        ) : null
      }
    />
  );
}
