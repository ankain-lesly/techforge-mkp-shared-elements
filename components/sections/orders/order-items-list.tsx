import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { cn } from "@/@package/shared/lib/utils";
import { Order } from "@/@package/shared/types/schema";
import { Image } from "expo-image";
import React from "react";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { RenderXAFCard } from "../../common";

interface OrderItemsListProps {
  order: Order;
}

export const OrderItemsList = ({ order }: OrderItemsListProps) => {
  if (!order.items?.length) return null;

  return (
    <View className="px-6 py-4">
      <View className="flex-row items-center justify-between mb-4">
        <ThemeText className="text-lg font-bold text-foreground fx__nt-raleway-bold">
          Order Items
        </ThemeText>
        <View className="bg-primary/10 px-3 py-1 rounded-full">
          <ThemeText className="text-[10px] font-bold text-primary uppercase">
            {order.items.length} {order.items.length === 1 ? 'Item' : 'Items'}
          </ThemeText>
        </View>
      </View>

      <View className="gap-1 bg-card border border-border p-3 rounded-2xl">
        {order.items.map((item, index) => (
          <Animated.View
            key={item.id}
            entering={FadeInDown.delay(index * 100).duration(500)}
            className={cn(
              "p-3 rounded-2xl bg-foreground/[0.02] border border-transparent",
              index < order.items?.length! - 1 && "__mb-2"
            )}
          >
            {/* Main Item Row */}
            <View className="flex-row items-center">
              <View className="size-14 rounded-xl bg-foreground/5 overflow-hidden border border-foreground/5">
                {item.productImage ? (
                  <Image
                    source={{ uri: item.productImage }}
                    style={{ width: '100%', height: '100%' }}
                    contentFit="cover"
                  />
                ) : (
                  <View className="flex-1 items-center justify-center">
                    <ThemeText className="text-[10px] text-foreground-muted">No Image</ThemeText>
                  </View>
                )}
              </View>

              <View className="flex-1 ml-3">
                <ThemeText className="text-sm font-bold text-foreground mb-0.5" numberOfLines={1}>
                  {item.product?.name}
                </ThemeText>
                <View className="flex-row items-center">
                  <ThemeText className="text-[10px] text-foreground-muted uppercase tracking-wider">
                    Qty: <ThemeText className="font-bold text-foreground">{item.quantity}</ThemeText>
                  </ThemeText>
                  {item.product?.sku && (
                    <ThemeText className="text-[10px] text-foreground-muted ml-2 uppercase">
                      • SKU: {item.product.sku.slice(0, 6)}
                    </ThemeText>
                  )}
                </View>
              </View>

              <View className="items-end">
                <RenderXAFCard
                  amount={Number(item.price) * item.quantity}
                  amtClassName="text-sm font-bold text-foreground"
                  xafClassName="text-[10px] text-foreground-muted"
                  amtStyle={{ fontVariant: ["tabular-nums"] }}
                />
              </View>
            </View>

            {/* Addons List */}
            {item.addons && item.addons.length > 0 && (
              <View className="mt-3 pt-3 border-t border-foreground/5">
                <ThemeText className="text-[10px] font-bold text-foreground-muted uppercase tracking-[1px] mb-2">
                  Addons ({item.addons.length})
                </ThemeText>
                <View className="gap-2">
                  {item.addons.map((addon) => (
                    <View key={addon.id} className="flex-row justify-between items-center bg-foreground/[0.03] px-3 py-2 rounded-xl">
                      <View className="flex-row items-center flex-1">
                        <View className="size-1.5 rounded-full bg-primary mr-2" />
                        <ThemeText className="text-xs text-foreground font-medium flex-1">
                          {addon.name}
                          <ThemeText className="text-foreground-muted font-normal"> x{addon.quantity}</ThemeText>
                        </ThemeText>
                      </View>
                      <RenderXAFCard
                        amount={addon.total}
                        amtClassName="text-xs font-bold text-foreground-muted"
                        xafClassName="text-[8px]"
                      />
                    </View>
                  ))}
                </View>
              </View>
            )}
          </Animated.View>
        ))}
      </View>
    </View>
  );
};
