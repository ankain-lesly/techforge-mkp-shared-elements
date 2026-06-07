import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import {
  mapDeliveryRatingFeedback,
  useSubmitFeedback,
} from "@/@package/shared/lib/api/feedback.query";
import { Feather, Ionicons } from "@expo/vector-icons";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "../ui/button";
import { CustomModalWrapper } from "../ui/custom-modal";
import { LeeModalProps } from "./core/lee-modal-hook";

import React, { useCallback, useRef, useState } from "react";
import { scheduleOnRN } from "react-native-worklets";

export const FEEDBACK_EMOJIS = ["😠", "😐", "😊", "😁", "😍"];

/** Maps a 1-based emoji tap to a 1–5 star rating when fewer than 5 emojis are shown. */
export function scaleEmojiRatingToFive(
  selected: number,
  emojiCount: number,
): number {
  if (emojiCount <= 0 || selected <= 0) return 0;
  if (emojiCount >= 5) return Math.min(5, selected);
  return Math.max(1, Math.min(5, Math.round((selected / emojiCount) * 5)));
}

export interface FeedbackModalInput {
  rating?: number;
  feedback?: string;
  label?: string;
  message?: string;
  showEmojiRatingsFirst?: boolean;
  emojiLabel?: string;
  deliveryId?: string;
  orderId?: string;
  orderNumber?: string;
  vendorId?: string;
}

export const FeedbackModal = ({
  data,
  onComplete,
}: LeeModalProps<FeedbackModalInput>) => {
  const insets = useSafeAreaInsets();
  const { colors } = useThemeColor();
  const submitFeedbackMutation = useSubmitFeedback();
  const {
    emojiLabel = "How was it?",
    label = "You've come a long way",
    message = "How was your experience with Delivo",
  } = data;

  const [{ rating, feedback }, setForm] = useState({
    rating: data.rating || 0,
    feedback: data.feedback || "",
  });

  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return;

    try {
      await submitFeedbackMutation.mutateAsync(
        mapDeliveryRatingFeedback({
          deliveryId: data.deliveryId,
          orderId: data.orderId,
          orderNumber: data.orderNumber,
          rating: rating,
          comment: feedback,
        }),
      );
      setIsSuccess(true);
      setTimeout(() => {
        onComplete?.({ rating: rating, feedback: feedback });
      }, 2000);
    } catch {}
  };

  if (isSuccess) {
    return (
      <CustomModalWrapper nudge>
        <View className="py-10 items-center justify-center">
          <View className="w-20 h-20 bg-green-100 rounded-full items-center justify-center mb-6">
            <Feather name="check" size={40} color="#10B981" />
          </View>
          <Text className="text-2xl font-bold text-foreground text-center">
            Thank You!
          </Text>
          <Text className="text-foreground-primary text-center mt-2 px-10 leading-6">
            Your feedback helps us make Delivo better for everyone.
          </Text>
        </View>
      </CustomModalWrapper>
    );
  }

  if (data?.showEmojiRatingsFirst && rating === 0) {
    return (
      <CustomModalWrapper nudge closeBtn title="Give feedback">
        <View className="p-6 w-full mb-4">
          <EmojiRating
            onRate={(rating) => {
              setForm((prev) => ({ ...prev, rating }));
            }}
            emojis={FEEDBACK_EMOJIS.filter((_, i) => i % 2 === 0)}
          />
          <Text className="text-lg text-foreground font-semibold text-center">
            {emojiLabel}
          </Text>
        </View>
      </CustomModalWrapper>
    );
  }

  const renderRatingButtons = () => {
    return [1, 2, 3, 4, 5].map((star) => (
      <TouchableOpacity
        key={star}
        className={`mx-2 ${rating >= star ? "opacity-100 scale-110" : "opacity-89"}`}
        onPress={() => setForm((prev) => ({ ...prev, rating: star }))}>
        <Ionicons
          // name={rating >= star ? "star" : "star-outline"}
          name="star"
          size={44}
          color={rating >= star ? "#ffa200ff" : colors.foregroundMuted}
          // fill={rating >= star ? "#F59E0B" : "transparent"}
        />
      </TouchableOpacity>
    ));
  };

  return (
    <CustomModalWrapper nudge closeBtn title="Give feedback">
      <View className="items-center px-4 mb-8">
        <Text className="text-primary font-semibold mb-2">{label}</Text>
        {/* {orderNumber ? (
          <Text className="text-sm text-foreground-muted text-center mb-1">
            Order #{orderNumber}
          </Text>
        ) : null} */}
        <Text className="text-lg text-foreground-primary text-center px-4 leading-6">
          {message}
        </Text>
      </View>

      {/* Rating Section */}
      <View className="mb-10 items-center">
        <View className="flex-row items-center justify-center">
          {renderRatingButtons()}
        </View>
        <View className="h-6 mt-4">
          {rating > 0 && (
            <Text className="text-center text-primary font-bold text-lg">
              {rating === 1 && "Dissatisfied 😞"}
              {rating === 2 && "Could be better 😐"}
              {rating === 3 && "Good 🙂"}
              {rating === 4 && "Very Good! 😊"}
              {rating === 5 && "Amazing! 🤩"}
            </Text>
          )}
        </View>
      </View>

      {/* Feedback Section */}
      <View className="bg-card border border-border rounded-2xl p-4 mb-4 shadow-sm mt-2">
        <ThemeText className="text-[10px] text-foreground-muted font-bold uppercase tracking-widest mb-2">
          Please provide your feedback
        </ThemeText>
        <TextInput
          placeholder="Tell us what you think.."
          placeholderTextColor={colors.foregroundMuted}
          multiline
          numberOfLines={3}
          className="text-foreground text-sm min-h-20"
          textAlignVertical="top"
          value={feedback}
          onChangeText={(feedback) =>
            setForm((prev) => ({ ...prev, feedback }))
          }
        />
      </View>

      {/* Submit Button */}
      <View className="mt-4" style={{ paddingBottom: insets.bottom }}>
        <Button
          onPress={handleSubmit}
          disabled={rating === 0 || submitFeedbackMutation.isPending}
          text={
            submitFeedbackMutation.isPending ? "Submitting..." : "Send Feedback"
          }
          className="bg-primary h-14 rounded-2xl"
          textClassName="text-white font-bold text-lg"
          isLoading={submitFeedbackMutation.isPending}
        />
        {submitFeedbackMutation.isError && (
          <Text className="text-destructive text-center mt-4 font-semibold">
            {submitFeedbackMutation.error?.message ||
              "Something went wrong. Please try again."}
          </Text>
        )}
      </View>
    </CustomModalWrapper>
  );
};

// // --- Emoji Rating Component ---
// interface RatingEmojisProps {
//   currentRating: number;
//   onRate: (rating: number) => void;
//   emojis: string[];
// }

// export const EmojiRating: React.FC<RatingEmojisProps> = ({
//   currentRating,
//   onRate,
//   emojis,
// }) => {
//   return (
//     <View className="flex-row justify-center my-4">
//       {emojis.map((emoji, index) => (
//         <RenderEmojiItem
//           emojiLength={emojis.length}
//           index={index}
//           emoji={emoji}
//           onRate={onRate}
//           rating={currentRating}
//           key={index}
//         />
//       ))}
//     </View>
//   );
// };
// interface RenderEmojiItemProps {
//   emojiLength: number;
//   index: number;
//   emoji: string;
//   onRate: (rate: number) => void;
//   rating: number;
// }
// export const RenderEmojiItem = ({
//   emojiLength,
//   index,
//   emoji,
//   onRate,
//   rating,
// }: RenderEmojiItemProps) => {
//   // Emojis representing the scale from 1 (bad) to 5 (excellent)
//   const animatedValue = useSharedValue(1);
//   // Array of shared values for each emoji's scale animation
//   const emojiScales = useRef(
//     Array.from({ length: emojiLength }, () => animatedValue),
//   ).current;

//   const handleEmojiPress = useCallback(
//     (index: number) => {
//       onRate?.(index + 1); // +1 because index is 0-based

//       // Animate the pressed emoji
//       emojiScales[index].value = withSpring(
//         1.3,
//         { damping: 10, stiffness: 100 },
//         () => {
//           emojiScales[index].value = withSpring(1); // Bounce back to original size
//         },
//       );

//       // Animate other emojis based on selection
//       emojiScales.forEach((scale, i) => {
//         if (i <= index) {
//           // Selected emojis (or those leading up to the selected one)
//           scale.value = withTiming(1.1, { duration: 150 }, () => {
//             scale.value = withSpring(1);
//           });
//         } else {
//           // Unselected emojis
//           scale.value = withTiming(0.8, { duration: 150 }, () => {
//             scale.value = withSpring(1);
//           });
//         }
//       });
//     },
//     [onRate, emojiScales],
//   );

//   const animatedStyle = useAnimatedStyle(() => {
//     return {
//       // transform: [{ scale: emojiScales[index].value }],
//       transform: [
//         { scale: withSpring(index + 1 === rating ? 1.5 : 1, { damping: 50 }) },
//       ],
//     };
//   });

//   return (
//     <TouchableOpacity
//       key={index}
//       onPress={() => handleEmojiPress(index)}
//       activeOpacity={0.7}
//       className="p-2">
//       <Animated.View style={[animatedStyle]}>
//         <Text
//           className={`text-4xl ${index < rating ? "opacity-100" : "opacity-50"}`} // Full opacity for selected, lower for unselected
//         >
//           {emoji}
//         </Text>
//       </Animated.View>
//     </TouchableOpacity>
//   );
// };

// ─── Per-emoji shared values live here, created once per emoji list ───────────
// This hook must be called at the parent level and the values passed down,
// OR we restructure so the parent owns the shared value array.
// See the parent wrapper below.

interface EmojiItemProps {
  index: number;
  emoji: string;
  rating: number;
  // Each item receives the full scales array so it can animate siblings
  scales: ReturnType<typeof useSharedValue<number>>[];
  rotations: ReturnType<typeof useSharedValue<number>>[];
  onRate?: (rating: number) => void;
}

export const EmojiItem = ({
  index,
  emoji,
  rating,
  scales,
  rotations,
  onRate,
}: EmojiItemProps) => {
  const handlePress = useCallback(() => {
    const PRESSED = index;

    // ── Phase 1: Animate ALL emojis first, call onRate only when done ────────

    // Track completion — we only need to wait for the pressed emoji's
    // full sequence before firing the callback
    const fireCallback = () => {
      onRate?.(index + 1);
    };

    scales.forEach((scale, i) => {
      const rotation = rotations[i];

      if (i === PRESSED) {
        // ── Pressed emoji: pop → wobble → settle ──────────────────────────
        rotation.value = withSequence(
          withTiming(-15, { duration: 40, easing: Easing.out(Easing.quad) }),
          withTiming(12, { duration: 60, easing: Easing.inOut(Easing.quad) }),
          withTiming(-8, { duration: 50, easing: Easing.inOut(Easing.quad) }),
          withTiming(5, { duration: 40, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: 30, easing: Easing.out(Easing.quad) }),
        );

        scale.value = withSequence(
          // Quick squash down
          withTiming(0.9, { duration: 50, easing: Easing.in(Easing.quad) }),
          // Big pop up - fire callback when this finishes
          withSpring(
            1.5,
            { damping: 10, stiffness: 450, mass: 0.8 },
            (finished) => {
              "worklet";
              if (finished) {
                scheduleOnRN(fireCallback);
              }
            },
          ),
          // Settle to selected size
          withSpring(1.2, { damping: 12, stiffness: 200 }),
        );
      } else if (i < PRESSED) {
        // ── Leading emojis: subtle shrink ───────────────────────────
        const delay = (PRESSED - 1 - i) * 20;
        scale.value = withDelay(delay, withTiming(0.8, { duration: 150 }));
        rotation.value = withDelay(delay, withTiming(0, { duration: 100 }));
      } else {
        // ── Trailing emojis: subtle shrink ────────────────────────────
        const delay = (i - PRESSED - 1) * 20;
        scale.value = withDelay(delay, withTiming(0.8, { duration: 150 }));
        rotation.value = withDelay(delay, withTiming(0, { duration: 100 }));
      }
    });
  }, [index, scales, onRate, rotations]);

  // ── Animated style reads from this emoji's own shared values ──────────────
  const animatedStyle = useAnimatedStyle(() => {
    const isSelected = index + 1 === rating;
    const isLessThanRating = index < rating;

    return {
      transform: [
        { scale: scales[index].value },
        { rotate: `${rotations[index].value}deg` },
      ],
      opacity: withTiming(isLessThanRating ? 1 : isSelected ? 1 : 0.45, {
        duration: 200,
      }),
    };
  });

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={1} // We handle our own press feedback via animation
      style={{ padding: 8 }}>
      <Animated.View style={animatedStyle}>
        <Text style={{ fontSize: 36 }}>{emoji}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

// ─── Parent wrapper — owns all shared values ──────────────────────────────────
// Hooks cannot be called conditionally or inside loops, so the parent
// creates a fixed-length array of shared values and passes them down.

interface EmojiRatingProps {
  emojis: string[];
  rating?: number;
  onRate?: (rating: number) => void;
}

// export const EmojiRatingOld = ({
//   emojis,
//   rating,
//   onRate,
// }: EmojiRatingProps) => {
//   // ── Create one shared value per emoji, stable across renders ────────────
//   // useRef ensures these are created once regardless of re-renders.
//   // Each emoji gets its own independent scale and rotation value.
//   const scales = useRef(
//     emojis.map(() => useSharedValue(1)), // eslint-disable-line react-hooks/rules-of-hooks
//   ).current;

//   const rotations = useRef(
//     emojis.map(() => useSharedValue(0)), // eslint-disable-line react-hooks/rules-of-hooks
//   ).current;

//   return (
//     <Animated.View className={"flex-row items-center justify-center gap-2"}>
//       {emojis.map((emoji, index) => (
//         <EmojiItem
//           key={index}
//           index={index}
//           emoji={emoji}
//           rating={rating || 0}
//           scales={scales}
//           rotations={rotations}
//           onRate={onRate}
//         />
//       ))}
//     </Animated.View>
//   );
// };

// hooks/useEmojiSharedValues.ts

/**
 * Creates a stable array of shared values whose length never changes.
 * Each index always maps to the same shared value across renders.
 *
 * Safe because: the array length is fixed at mount time (emojis.length
 * never changes for a rating component), so the hook call order is stable.
 */
export function useEmojiSharedValues(length: number, initial: number) {
  // We call useSharedValue in a loop — this is safe ONLY because
  // `length` is constant for the lifetime of the component.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const values = Array.from({ length }, () => useSharedValue(initial));
  return useRef(values).current;
}

export const EmojiRating = ({ emojis, rating, onRate }: EmojiRatingProps) => {
  const scales = useEmojiSharedValues(emojis.length, 1);
  const rotations = useEmojiSharedValues(emojis.length, 0);

  return (
    <Animated.View className={"flex-row items-center justify-center gap-2"}>
      {emojis.map((emoji, index) => (
        <EmojiItem
          key={index}
          index={index}
          emoji={emoji}
          rating={rating || 0}
          scales={scales}
          rotations={rotations}
          onRate={(selected) => {
            onRate?.(scaleEmojiRatingToFive(selected, emojis.length));
          }}
        />
      ))}
    </Animated.View>
  );
};
