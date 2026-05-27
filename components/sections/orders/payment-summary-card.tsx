import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import {
  buildLabel,
  calculateDeliverySummary,
  calculateOrderSummary,
  cn,
} from "@/@package/shared/lib/utils";
import {
  Coupon,
  CouponUsage,
  Delivery,
  Order,
} from "@/@package/shared/types/schema";
import React, { useMemo } from "react";
import { View } from "react-native";
import { RenderXAFCard } from "../../common";

interface PaymentSummaryCardProps {
  order: Order;
}

export const PaymentSummaryCard = ({ order }: PaymentSummaryCardProps) => {
  const fees = 0;
  const tax = 0; // Tax is usually included or calculated separately

  // Calculate fee values
  const orderAmt = useMemo(() => calculateOrderSummary(order), [order]);
  const deliveryAmt = useMemo(
    () => calculateDeliverySummary(order.delivery),
    [order],
  );

  // Order Coupon
  const couponOrder = order?.couponUsages?.[0]?.coupon;
  const isOrderVendorFunded =
    couponOrder?.fundedBy === "vendor" &&
    couponOrder.creatorId === order?.vendorId;

  // Delivery Coupon
  const couponDelivery = order?.couponUsages?.[0]?.coupon;
  const isDeliveryVendorFunded =
    couponDelivery?.fundedBy === "vendor" &&
    couponDelivery.creatorId === order?.vendorId;

  const total = orderAmt.total + (deliveryAmt?.total || 0);
  return (
    <View className="px-6">
      <ThemeText className="text-lg font-medium text-foreground mb-2">
        Payment Summary
      </ThemeText>

      <View className="bg-foreground/5 rounded-4xl p-6 border border-foreground/5">
        <SummaryRow label="Subtotal" value={orderAmt.subtotal} />

        {/* Discount */}
        {orderAmt.discount > 0 && (
          <View
            className={cn(
              "py-2 px-4 rounded-3xl bg-primary/10 shadow",
              isOrderVendorFunded && "bg-destructive/10",
            )}>
            <ThemeText
              className={cn(
                "italic font-bold text-lg text-primary",
                isOrderVendorFunded && "text-destructive",
              )}>
              [{couponOrder?.code || "- - -"}]
            </ThemeText>
            <SummaryRow
              label="Order Discount"
              value={orderAmt.discount}
              isDiscount
            />
          </View>
        )}

        {/* Delivery Fee */}
        {order.type === "delivery" && deliveryAmt && (
          <SummaryRow label="Delivery Fee" value={deliveryAmt.deliveryFee} />
        )}

        {/* Delivery Discount */}
        {deliveryAmt && deliveryAmt?.discount > 0 && (
          <View
            className={cn(
              "py-2 px-4 rounded-3xl bg-primary/10 shadow",
              isDeliveryVendorFunded && "bg-destructive/10",
            )}>
            <ThemeText
              className={cn(
                "italic font-bold text-lg text-primary",
                isDeliveryVendorFunded && "text-destructive",
              )}>
              [{couponDelivery?.code || "- - -"}]
            </ThemeText>
            <SummaryRow
              label="Delivery Discount"
              value={deliveryAmt.discount!}
              isDiscount
            />
          </View>
        )}

        {/* Tax */}
        {tax > 0 && <SummaryRow label="Estimated Tax" value={tax} />}

        {/* Service Fees */}
        {fees > 0 && <SummaryRow label="Service Fees" value={fees} />}

        <View className="h-px bg-foreground/10 my-4" />

        <View className="flex-row justify-between items-center">
          <ThemeText className="text-base font-bold text-foreground">
            Total Amount
          </ThemeText>
          <RenderXAFCard
            amount={total}
            amtClassName="text-xl font-black text-primary"
            xafClassName="text-xs font-bold text-primary opacity-80"
          />
        </View>

        <View className="mt-4 pt-4 border-t border-foreground/5 flex-row items-center">
          <View className="size-8 rounded-full bg-success/10 items-center justify-center mr-3">
            <ThemeText className="text-[10px] font-bold text-success">
              ✓
            </ThemeText>
          </View>
          <ThemeText className="text-xs text-foreground-muted flex-1">
            Paid via{" "}
            <ThemeText className="font-bold text-foreground">
              {buildLabel(order.paymentProvider) || "Mobile Money"}
            </ThemeText>
          </ThemeText>
        </View>
      </View>
    </View>
  );
};

interface DeliverySummary {
  delivery: Delivery;
  couponUsages: CouponUsage[];
  paymentProvider: string;
}

export const DeliveryPaymentSummaryCard = ({
  delivery,
  paymentProvider,
}: DeliverySummary) => {
  const fees = 0;
  const tax = 0; // Tax is usually included or calculated separately

  // Calculate fee values
  const deliveryAmt = useMemo(
    () => calculateDeliverySummary(delivery),
    [delivery],
  );

  if (!deliveryAmt) return;

  const { discount, total, deliveryFee } = deliveryAmt;
  const coupon = delivery?.couponUsages?.[0]?.coupon;

  const isVendorFunded =
    coupon?.fundedBy === "vendor" && coupon.creatorId === delivery?.vendorId;
  const isDriverFunded =
    coupon?.fundedBy === "driver" && coupon.creatorId === delivery?.driverId;

  const isFunded = isVendorFunded || isDriverFunded;

  return (
    <View className="px-6 py-4">
      <ThemeText className="text-lg font-bold text-foreground fx__nt-raleway-bold mb-4">
        Payment Summary
      </ThemeText>

      <View className="bg-foreground/5 rounded-4xl p-6 border border-foreground/5">
        {/* Delivery Fee */}
        <SummaryRow label="Actual Delivery Fee" value={deliveryFee} />
        {/* Discount */}

        {/* Delivery Discount */}
        {discount > 0 && (
          <View
            className={cn(
              "py-2 px-4 rounded-3xl bg-primary/10 shadow",
              isFunded && "bg-destructive/10",
            )}>
            <View className="flex-row gap-2">
              <ThemeText
                className={cn(
                  "italic font-bold text-lg text-primary",
                  isFunded && "text-destructive",
                )}>
                [{coupon?.code || "- - -"}]
              </ThemeText>
              <DiscountValueCard
                coupon={coupon!}
                colorClassName={isFunded ? "text-destructive" : "text-primary"}
              />
            </View>
            <SummaryRow label="Delivery Discount" value={discount} isDiscount />
          </View>
        )}

        {/* Tax */}
        <SummaryRow label="Estimated Tax/Charges" value={tax} />

        {/* Service Fees */}
        {/* {fees > 0 && ( */}
        <SummaryRow label="Service Fees" value={fees} />
        {/* )} */}

        <View className="h-px bg-foreground/10 my-4" />

        <View className="flex-row justify-between items-center">
          <ThemeText className="text-base font-bold text-foreground">
            Net Earnings
          </ThemeText>
          <RenderXAFCard
            amount={total}
            amtClassName="text-xl font-black text-primary"
            xafClassName="text-xs font-bold text-primary opacity-80"
          />
        </View>

        <View className="mt-4 pt-4 border-t border-foreground/5 flex-row items-center">
          <View className="size-8 rounded-full bg-success/10 items-center justify-center mr-3">
            <ThemeText className="text-[10px] font-bold text-success">
              ✓
            </ThemeText>
          </View>
          <ThemeText className="text-xs text-foreground-muted flex-1">
            Paid via{" "}
            <ThemeText className="font-bold text-foreground">
              {buildLabel(paymentProvider) || "Mobile Money"}
            </ThemeText>
          </ThemeText>
        </View>
      </View>
    </View>
  );
};

interface SummaryRowProps {
  label: string;
  value: number;
  isDiscount?: boolean;
  amtClassName?: string;
}

const SummaryRow = ({
  label,
  value,
  amtClassName = "text-foreground font-bold",
}: SummaryRowProps) => {
  return (
    <View className="flex-row justify-between items-center py-1.5">
      <ThemeText className="text-sm text-foreground-muted">{label}</ThemeText>
      <RenderXAFCard
        amount={value}
        amtClassName={`text-sm ${amtClassName}`}
        xafClassName="text-[10px] opacity-40"
      />
    </View>
  );
};

export const DiscountValueCard = ({
  coupon,
  colorClassName = "text-foreground",
}: {
  coupon: Coupon;
  colorClassName: string;
}) => {
  // const { colors } = useThemeColor();
  // const isActive = coupon.status === 'active';

  // Quick lookup for compact rendering
  const config = {
    percentage: { icon: "percent", prefix: "", suffix: "% OFF" },
    fixed_amount: { icon: "cash-minus", prefix: "- XAF", suffix: "" },
    payable_amount: { icon: "tag-check", prefix: "XAF", suffix: " ONLY" },
  }[coupon.discountType] || { icon: "ticket", prefix: "", suffix: "" };

  return (
    <View className="flex-row items-center">
      {/* Hero Text */}
      <View className="flex-row items-baseline">
        {!!config.prefix && (
          <ThemeText
            className={cn(
              "text-xs font-bold text-foreground mr-1",
              colorClassName,
            )}>
            {config.prefix}
          </ThemeText>
        )}
        <ThemeText
          className={cn(
            "text-base font-black text-foreground-primary",
            colorClassName,
          )}>
          {coupon.discountValue}
        </ThemeText>
        {!!config.suffix && (
          <ThemeText
            className={cn("font-bold text-foreground ml-1", colorClassName)}>
            {config.suffix}
          </ThemeText>
        )}
      </View>
    </View>
  );
};
