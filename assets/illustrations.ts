/**
 * Semantic illustration registry for Delivo mobile UI framework.
 * Components are rendered via Illustration (react-native-svg), not static PNGs.
 */
export type IllustrationVariant =
  | "orders"
  | "products"
  | "wallet"
  | "search"
  | "notifications"
  | "campaign"
  | "coupon"
  | "deliveries"
  | "network";

export const ILLUSTRATION_VARIANTS: IllustrationVariant[] = [
  "orders",
  "products",
  "wallet",
  "search",
  "notifications",
  "campaign",
  "coupon",
  "deliveries",
  "network",
];

/** Maps variant → source module (for docs / missing-assets tracking) */
export const ILLUSTRATION_REGISTRY: Record<
  IllustrationVariant,
  { module: string; description: string }
> = {
  orders: {
    module: "components/ui/illustrations/illustration-svg",
    description: "Empty order history",
  },
  products: {
    module: "components/ui/illustrations/illustration-svg",
    description: "Empty product catalog",
  },
  wallet: {
    module: "components/ui/illustrations/illustration-svg",
    description: "Empty wallet / transactions",
  },
  search: {
    module: "components/ui/illustrations/illustration-svg",
    description: "No search results",
  },
  notifications: {
    module: "components/ui/illustrations/illustration-svg",
    description: "Empty notifications",
  },
  campaign: {
    module: "components/ui/illustrations/illustration-svg",
    description: "Empty campaigns list",
  },
  coupon: {
    module: "components/ui/illustrations/illustration-svg",
    description: "Empty coupons list",
  },
  deliveries: {
    module: "components/ui/illustrations/illustration-svg",
    description: "No assigned deliveries",
  },
  network: {
    module: "components/ui/illustrations/illustration-svg",
    description: "Network / load error",
  },
};
