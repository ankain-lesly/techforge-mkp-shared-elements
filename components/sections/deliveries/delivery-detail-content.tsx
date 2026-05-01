import DeliverySectionTimeline from '@/@package/shared/components/sections/deliveries/delivery-timeline';
import Button from '@/@package/shared/components/ui/button';
import { ThemeText } from '@/@package/shared/components/ui/theme-text';
import { getDeliveryPrimaryAction } from '@/@package/shared/lib/delivery-utils';
import { DELIVERY_ACTIONS_CONFIG } from '@/constants';
import { Delivery } from '@/types';
import React from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { CourierCard, CustomerCard } from '../orders/logistics-card';
import { OrderItemsList } from '../orders/order-items-list';
import { DeliveryPaymentSummaryCard } from '../orders/payment-summary-card';
import { DeliveryHero } from './delivery-hero';
import { PremiumMapSection } from './premium-map-section';
import { ProofOfDeliveryCard } from './proof-of-delivery';
import { useDeliveryActions } from './useDeliveryActions';

interface Props {
  delivery: Delivery;
  isRefreshing: boolean;
  handleRefresh: () => void
}

export const DeliveryDetailContent = ({ delivery, handleRefresh, isRefreshing }: Props) => {
  const { handleMenuAction } = useDeliveryActions(delivery, { ...DELIVERY_ACTIONS_CONFIG })
  // const { pickup, dropoff } = getLocations(delivery)
  // const { colors } = useThemeColor();

  const order = delivery.order!

  // const config = getDeliveryStatusConfig(delivery.status)
  const action = getDeliveryPrimaryAction(delivery.status)

  // const handleNavigateDropoff = () => {
  //   openGoogleOrAppleMaps(pickup, dropoff)
  // }

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
        className="flex-1"
        showsVerticalScrollIndicator={false}
      >
        <DeliveryHero delivery={delivery} />

        <DeliverySectionTimeline order={order} delivery={delivery} />

        <PremiumMapSection delivery={delivery} />

        {delivery.order && (
          <>
            <OrderItemsList order={delivery.order} />
            <CustomerCard order={delivery.order} delivery={delivery} />
            <CourierCard delivery={delivery} />
            <DeliveryPaymentSummaryCard delivery={delivery} couponUsages={delivery?.order?.couponUsages || []} paymentProvider={order?.paymentProvider} />
            <ProofOfDeliveryCard delivery={delivery} />
          </>
        )}

        {/* Footer info */}
        <View className="px-6 py-12 items-center opacity-30">
          <ThemeText className="text-[10px] font-bold text-foreground-muted uppercase tracking-[2px]">
            Delivo Logistics • Real-time Tracking
          </ThemeText>
        </View>

      </ScrollView>

      {/* Persistent Bottom Action Bar */}
      {/* {action && action.length > 0 && (
        <View className="absolute bottom-6 left-6 right-6 pb-safe">
          {action.map((a) => (
            <Button
              key={a.id}
              onPress={() => handleMenuAction(a.id)}
              {...a.button}
              className="rounded-[24px] h-16 shadow-2xl shadow-primary/40"
              textClassName="text-lg font-bold"
              rightIcon="chevron-right"
            />
          ))}
        </View>
      )} */}


      {/* Persistent Bottom Action Bar */}
      {action && action.length > 0 && (
        <View
          className="bg-card border-t border-border px-6 pt-2 _flex-row shadow-2xl pb-safe-offset-2 gap-2"
        >
          {action.map(a => {
            return (
              <Button
                key={a.id}
                onPress={() => handleMenuAction(a.id)}
                {...a.button}
              />
            );
          })}
        </View>
      )}
    </View>
  );
};


const SummaryRow = ({ label, value }: any) => (
  <View className="flex-row justify-between">
    <Text className="text-foreground-muted text-sm">{label}</Text>
    {typeof value === "string" ? (
      <Text className="text-foreground font-medium text-sm">{value}</Text>
    ) : value}
  </View>
);