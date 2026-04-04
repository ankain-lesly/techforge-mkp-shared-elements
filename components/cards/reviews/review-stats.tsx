import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import type { ReviewStats } from "@/lib/api/reviews.query";
import {
  calculateRatingPercentages,
  formatRating,
  getRatingColorClass,
} from "@/lib/api/reviews.query";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, View } from "react-native";

interface ReviewStatsProps {
  stats: ReviewStats | undefined;
  isLoading?: boolean;
  onFilterPress?: () => void;
}

const STAR_COLORS: Record<number, string> = {
  5: "#22c55e",
  4: "#84cc16",
  3: "#eab308",
  2: "#f97316",
  1: "#ef4444",
};

/**
 * Review stats header — average rating, total count, distribution bars.
 * Premium compact block for reviews screen.
 */
export function ReviewStatsSection({
  stats,
  isLoading,
  onFilterPress,
}: ReviewStatsProps) {
  const { colors } = useThemeColor();

  if (isLoading || !stats) {
    return (
      <View className="mx-4 mb-4 rounded-2xl bg-background-primary border border-border/50 p-5">
        <View className="flex-row items-center gap-4">
          <View className="w-16 h-16 rounded-2xl bg-foreground/5" />
          <View className="flex-1 gap-2">
            <View className="h-5 w-24 bg-foreground/10 rounded" />
            <View className="h-3 w-20 bg-foreground/10 rounded" />
          </View>
        </View>
      </View>
    );
  }

  const avg = stats.averageRating ?? 0;
  const total = stats.totalReviews ?? 0;
  const percentages = calculateRatingPercentages(stats.ratingDistribution);

  return (
    <View className="mx-4 mb-4 rounded-2xl bg-card border border-border/50 overflow-hidden">
      <View className="p-5">
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center gap-4">
            <View className="w-16 h-16 rounded-2xl bg-primary/10 items-center justify-center">
              <Feather name="star" size={28} color={colors.primary} />
            </View>
            <View>
              <ThemeText
                className={`text-2xl font-bold ${getRatingColorClass(avg)}`}>
                {formatRating(avg)}
              </ThemeText>
              <ThemeText className="text-sm text-foreground-muted mt-0.5">
                {total} review{total !== 1 ? "s" : ""}
              </ThemeText>
            </View>
          </View>
          {onFilterPress && (
            <Pressable
              onPress={() => Haptics.selectionAsync() && onFilterPress()}
              className="flex-row items-center gap-2 px-3 py-2 rounded-xl bg-background-primary">
              <Feather name="filter" size={18} color={colors.foregroundMuted} />
              <ThemeText className="text-sm font-medium text-foreground">Filter</ThemeText>
            </Pressable>
          )}
        </View>

        <View className="gap-2">
          {([5, 4, 3, 2, 1] as const).map((star) => {
            const pct = percentages[star] ?? 0;
            const count = stats.ratingDistribution?.[star] ?? 0;
            return (
              <View key={star} className="flex-row items-center gap-3">
                <View className="flex-row items-center w-12">
                  <ThemeText className="text-sm font-medium text-foreground">
                    {star}
                  </ThemeText>
                  <Feather
                    name="star"
                    size={14}
                    color={STAR_COLORS[star]}
                    style={{ marginLeft: 4 }}
                  />
                </View>
                <View className="flex-1 h-2 rounded-full bg-background-primary overflow-hidden">
                  <View
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, pct)}%`,
                      backgroundColor: STAR_COLORS[star],
                    }}
                  />
                </View>
                <ThemeText className="text-xs text-foreground-muted w-8 text-right">
                  {count}
                </ThemeText>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}
