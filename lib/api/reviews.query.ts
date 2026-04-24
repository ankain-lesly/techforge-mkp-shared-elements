import {
  makePaginatedRequest,
  makeRequest,
} from "@/@package/shared/lib/api/utils/api-fetch";
import { toQueryParams } from "@/@package/shared/lib/utils";
import { Review } from "@/@package/shared/types/schema";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ============= TYPES =============

export interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export interface ReviewFilters {
  vendorId?: string;
  rating?: number;
  reviewerType?: string;
  reviewTo?: string;
  isPlatform?: boolean | string;
  page?: number;
  limit?: number;
}

// ============= QUERY HOOKS =============

/**
 * Get reviews for a vendor
 * Fetches customer reviews about the vendor
 */
export const useGetVendorReviews = (
  vendorId: string,
  filters?: ReviewFilters
) => {
  const queryParams = toQueryParams(filters || {});

  return useQuery({
    queryKey: ["vendor-reviews", vendorId, filters],
    queryFn: async () => {
      return await makePaginatedRequest<Review[]>(
        `/reviews?${queryParams.toString()}`
      );
    },
    enabled: !!vendorId,
  });
};

/**
 * Get vendor review statistics
 * Fetches aggregated stats for vendor reviews
 */
export const useGetVendorReviewStats = (vendorId: string) => {
  return useQuery({
    queryKey: ["vendor-review-stats", vendorId],
    queryFn: async () => {
      return await makeRequest<ReviewStats>(
        "GET",
        `/reviews/stats/vendor/${vendorId}`
      );
    },
    enabled: !!vendorId,
  });
};

/**
 * Get a single review by ID
 */
export const useGetReview = (reviewId: string) => {
  return useQuery({
    queryKey: ["review", reviewId],
    queryFn: async () => {
      return await makeRequest<Review>("GET", `/reviews/${reviewId}`);
    },
    enabled: !!reviewId,
  });
};

/**
 * Get platform feedback submitted by the vendor
 * Fetches reviews that the vendor gave to the platform
 */
export const useGetMyPlatformFeedback = (vendorId: string) => {
  const queryParams = toQueryParams({
    vendorId,
    reviewerType: "vendor",
    reviewTo: "admin",
    isPlatform: "true",
  });

  return useQuery({
    queryKey: ["my-platform-feedback", vendorId],
    queryFn: async () => {
      return await makePaginatedRequest<Review[]>(
        `/reviews?${queryParams.toString()}`
      );
    },
    enabled: !!vendorId,
  });
};

// ============= MUTATION HOOKS =============

/**
 * Submit platform feedback (vendor reviews the platform)
 */
export const useSubmitPlatformFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      rating: number;
      comment?: string;
      images?: string[];
    }) =>
      await makeRequest<Review>("POST", `/reviews`, {
        ...payload,
        reviewTo: "admin",
        isPlatform: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-platform-feedback"] });
    },
  });
};

/**
 * Respond to a customer review
 * Note: This would typically be part of a review response system
 * For now, we'll handle this as a comment/update to the review
 */
export const useRespondToReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { reviewId: string; response: string }) =>
      await makeRequest<Review>("PATCH", `/reviews/${payload.reviewId}`, {
        vendorResponse: payload.response,
      }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["vendor-reviews"] });
      if (data?.id) {
        queryClient.invalidateQueries({ queryKey: ["review", data.id] });
      }
    },
  });
};

/**
 * Mark a review as helpful
 */
export const useMarkReviewHelpful = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reviewId: string) =>
      await makeRequest<Review>("POST", `/reviews/${reviewId}/helpful`),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["vendor-reviews"] });
      if (data?.id) {
        queryClient.invalidateQueries({ queryKey: ["review", data.id] });
      }
    },
  });
};

/**
 * Delete/Hide a review (admin action)
 * Note: This would typically be an admin-only action
 */
export const useDeleteReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reviewId: string) =>
      await makeRequest<void>("DELETE", `/reviews/${reviewId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendor-reviews"] });
      queryClient.invalidateQueries({ queryKey: ["vendor-review-stats"] });
    },
  });
};

// ============= HELPER FUNCTIONS =============

/**
 * Calculate percentage distribution for ratings
 */
export const calculateRatingPercentages = (
  distribution: ReviewStats["ratingDistribution"]
): Record<number, number> => {
  const total = Object.values(distribution).reduce(
    (sum, count) => sum + count,
    0
  );
  if (total === 0) return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  return {
    5: Math.round((distribution[5] / total) * 100),
    4: Math.round((distribution[4] / total) * 100),
    3: Math.round((distribution[3] / total) * 100),
    2: Math.round((distribution[2] / total) * 100),
    1: Math.round((distribution[1] / total) * 100),
  };
};

/**
 * Format rating display (e.g., "4.5" or "5.0")
 */
export const formatRating = (rating: number): string => {
  return rating.toFixed(1);
};

/**
 * Get rating color class based on rating value
 */
export const getRatingColorClass = (rating: number): string => {
  if (rating >= 4.5) return "text-green-600";
  if (rating >= 3.5) return "text-yellow-600";
  if (rating >= 2.5) return "text-orange-600";
  return "text-red-600";
};
