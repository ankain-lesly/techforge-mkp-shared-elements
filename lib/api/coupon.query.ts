import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { Coupon, CouponUsage } from "@/@package/shared/types/schema";
import { useMutation } from "@tanstack/react-query";


export interface OrderCouponPayload {
  code: string;
  // vendorId?: string;
  orderId?: string;
  channel: "web" | "mobile" | "app"
}
/**
 * Hook to validate a coupon code without applying it.
 * Used for real-time feedback in the UI.
 */
export const useValidateOrderCoupon = () => {
  return useMutation({
    mutationFn: async (payload: OrderCouponPayload) => {
      return await makeRequest<Coupon>("POST", `/coupons/order/${payload.orderId}/validate`, payload);
    },
  });
};

/**
 * Hook to apply a coupon to an existing order.
 */
export const useApplyOrderCoupon = () => {
  return useMutation({
    mutationFn: async (payload: OrderCouponPayload) => {
      return await makeRequest<CouponUsage>("POST", `/coupons/order/${payload.orderId}/apply`, payload);
    },
  });
};

/**
 * Hook to remove an applied coupon from an order.
 */
export const useRemoveOrderCoupon = () => {
  return useMutation({
    mutationFn: async (payload: { orderId: string }) => {
      return await makeRequest<{ message: string }>("POST", `/coupons/order/${payload.orderId}/remove`);
    },
  });
};
