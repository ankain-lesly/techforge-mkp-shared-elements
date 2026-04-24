import Button from "@/@package/shared/components/ui/button";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { getRatingColorClass } from "@/@package/shared/lib/api/reviews.query";
import type { Review } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback } from "react";
import { Platform, Pressable, View } from "react-native";

interface ReviewCardProps {
  review: Review;
  onRespond?: (review: Review) => void;
  onMarkHelpful?: (reviewId: string) => void;
  isResponding?: boolean;
}

function formatDate(s: string) {
  const d = new Date(s);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 86400000) return "Today";
  if (diff < 172800000) return "Yesterday";
  if (diff < 604800000) return `${Math.floor(diff / 86400000)} days ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined });
}

/**
 * Single review card — rating, comment, date, respond CTA.
 * Premium list item for reviews screen.
 */
export function ReviewCard({
  review,
  onRespond,
  onMarkHelpful,
  isResponding,
}: ReviewCardProps) {
  const { colors } = useThemeColor();
  const hasResponse = !!(review as any).vendorResponse;
  const canRespond = onRespond && !hasResponse;

  const handleRespond = useCallback(() => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onRespond?.(review);
  }, [onRespond, review]);

  const handleHelpful = useCallback(() => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onMarkHelpful?.(review.id);
  }, [onMarkHelpful, review.id]);

  return (
    <View className="mx-4 mb-3 rounded-2xl bg-card border border-border/50 overflow-hidden">
      <View className="p-4">
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Feather
                key={i}
                name="star"
                size={16}
                color={review.rating >= i ? colors.primary : colors.foregroundMuted}
                style={{ opacity: review.rating >= i ? 1 : 0.3 }}
              />
            ))}
            <ThemeText className={`text-sm font-semibold ml-1 ${getRatingColorClass(review.rating)}`}>
              {review.rating.toFixed(1)}
            </ThemeText>
          </View>
          <ThemeText className="text-xs text-foreground-muted">
            {formatDate(review.createdAt)}
          </ThemeText>
        </View>
        {review.comment ? (
          <ThemeText className="text-foreground text-sm leading-5 mb-3" numberOfLines={4}>
            {review.comment}
          </ThemeText>
        ) : null}
        {hasResponse && (
          <View className="rounded-xl bg-background-primary p-3 mb-3">
            <ThemeText className="text-[11px] font-semibold text-foreground-muted uppercase tracking-wider mb-1">
              Your response
            </ThemeText>
            <ThemeText className="text-sm text-foreground">
              {(review as any).vendorResponse}
            </ThemeText>
          </View>
        )}
        <View className="flex-row items-center gap-2">
          {canRespond && (
            <Button
              text="Respond"
              variant="outline"
              size="sm"
              onPress={handleRespond}
              disabled={isResponding}
              className="min-h-9"
            />
          )}
          {onMarkHelpful && (
            <Pressable
              onPress={handleHelpful}
              className="flex-row items-center gap-1.5 px-3 py-2 rounded-lg bg-background-primary">
              <Feather name="thumbs-up" size={16} color={colors.foregroundMuted} />
              <ThemeText className="text-xs text-foreground-muted">
                Helpful {review.isHelpful > 0 ? `(${review.isHelpful})` : ""}
              </ThemeText>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}
