import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import type { Transaction } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  View
} from "react-native";


function formatAmount(amount: string | undefined, status: string): string {
  if (amount === undefined || amount === null) return "—";
  const num = parseFloat(amount);
  if (Number.isNaN(num)) return amount;
  const prefix = status === "successful" ? "+" : num < 0 ? "" : "+";
  return `${prefix}${num.toLocaleString()}`;
}

function formatDate(value: string | undefined): string {
  if (!value) return "—";
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleString(undefined, {
      dateStyle: "short",
      timeStyle: "short",
    });
  } catch {
    return "—";
  }
}

export function TransactionRow({ item }: { item: Transaction }) {
  const { colors } = useThemeColor();
  const isSuccess = item.status === "successful";
  const isPending = item.status === "pending";

  return (
    <View className="px-6 py-3 border-b border-background-secondary bg-card">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 flex-row items-center gap-3">
          <View
            className={`w-10 h-10 rounded-xl items-center justify-center ${isSuccess
              ? "bg-success/10"
              : isPending
                ? "bg-warning/10"
                : "bg-background-primary"
              }`}>
            <Feather
              name={
                isSuccess
                  ? "check-circle"
                  : isPending
                    ? "clock"
                    : "alert-circle"
              }
              size={18}
              color={
                isSuccess ? colors.primary : isPending ? "#f59e0b" : colors.foregroundMuted
              }
            />
          </View>
          <View className="flex-1">
            <ThemeText
              className="text-foreground font-semibold fx__nt-raleway-semibold"
              numberOfLines={1}>
              {item.description || item.internalType || "Transaction"}
            </ThemeText>
            <ThemeText className="text-foreground-muted text-xs">
              {formatDate(item.createdAt)}
            </ThemeText>
          </View>
        </View>
        <ThemeText
          className={`font-bold fx__nt-raleway-bold ${isSuccess ? "text-primary" : isPending ? "text-warning" : "text-foreground-muted"
            }`}>
          {formatAmount(item.amount, item.status)} {item.currency}
        </ThemeText>
      </View>
    </View>
  );
}
