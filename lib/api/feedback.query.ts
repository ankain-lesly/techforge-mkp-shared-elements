import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { LToast } from "@/@package/shared/lib/toast-config";
import { useMutation } from "@tanstack/react-query";

export type FeedbackSource = "customer" | "vendor" | "driver" | "default";
export type FeedbackTarget =
  | "order"
  | "delivery"
  | "app_experience"
  | "support"
  | "other";
export type FeedbackCategory = "issue" | "suggestion" | "compliment" | "other";

export interface SubmitFeedbackInput {
  source?: FeedbackSource;
  target?: FeedbackTarget;
  targetId?: string;
  orderId?: string;
  rating?: number;
  category: FeedbackCategory | string;
  message: string;
}

const UI_CATEGORY_MAP: Record<string, FeedbackCategory> = {
  "Report a Bug": "issue",
  bug_report: "issue",
  "Suggest a Feature": "suggestion",
  feature_request: "suggestion",
  "App Crash": "issue",
  app_crash: "issue",
  "General Suggestion": "other",
  general: "other",
  issue: "issue",
  suggestion: "suggestion",
  compliment: "compliment",
  other: "other",
};

const UI_TARGET_MAP: Record<string, FeedbackTarget> = {
  "App Experience": "app_experience",
  Delivery: "delivery",
  Customer: "other",
  Restaurant: "order",
  Other: "other",
  order: "order",
  delivery: "delivery",
  app_experience: "app_experience",
  support: "support",
  other: "other",
};

export function mapFeedbackCategory(category: string): FeedbackCategory {
  return UI_CATEGORY_MAP[category] ?? "other";
}

export function mapFeedbackTarget(target?: string): FeedbackTarget {
  if (!target?.trim()) return "other";
  return UI_TARGET_MAP[target] ?? "other";
}

export function ratingToFeedbackCategory(rating: number): FeedbackCategory {
  if (rating >= 4) return "compliment";
  if (rating <= 2) return "issue";
  return "other";
}

export function buildDeliveryFeedbackMessage(
  rating: number,
  comment?: string,
  orderNumber?: string,
): string {
  const prefix = orderNumber
    ? `Delivery rating for order #${orderNumber}: ${rating}/5`
    : `Delivery rating: ${rating}/5`;
  const trimmed = comment?.trim();
  if (trimmed && trimmed.length >= 5) {
    return `${prefix}. ${trimmed}`;
  }
  return prefix;
}

export interface MapDriverFeedbackFormInput {
  source?: FeedbackSource;
  category: string;
  target?: string;
  targetId?: string;
  orderId?: string;
  rating?: number;
  message: string;
}

export function mapDriverFeedbackPayload(
  input: MapDriverFeedbackFormInput,
): SubmitFeedbackInput {
  const trimmedMessage = input.message?.trim() ?? "";
  const message =
    trimmedMessage.length >= 5
      ? trimmedMessage
      : input.rating && input.rating > 0
        ? buildDeliveryFeedbackMessage(input.rating, trimmedMessage)
        : trimmedMessage || "Driver feedback submitted";

  return {
    source: input.source ?? "driver",
    target: mapFeedbackTarget(input.target),
    targetId: input.targetId,
    orderId: input.orderId,
    rating: input.rating && input.rating > 0 ? input.rating : undefined,
    category: mapFeedbackCategory(input.category),
    message,
  };
}

export interface MapDeliveryRatingInput {
  deliveryId?: string;
  orderId?: string;
  orderNumber?: string;
  rating: number;
  comment?: string;
}

export function mapDeliveryRatingFeedback(
  input: MapDeliveryRatingInput,
): SubmitFeedbackInput {
  return {
    source: "driver",
    target: "delivery",
    targetId: input.deliveryId,
    orderId: input.orderId,
    rating: input.rating,
    category: ratingToFeedbackCategory(input.rating),
    message: buildDeliveryFeedbackMessage(
      input.rating,
      input.comment,
      input.orderNumber,
    ),
  };
}

export const useSubmitFeedback = () => {
  return useMutation({
    mutationFn: async (payload: SubmitFeedbackInput) =>
      await makeRequest("POST", "/feedbacks", payload),
    onSuccess: () => {
      LToast.success("Thank you for your feedback.");
    },
    onError: (error: Error) => {
      LToast.error(error?.message || "Could not submit feedback.");
    },
  });
};
