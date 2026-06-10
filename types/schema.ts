// ============= TYPE DEFINITIONS =============

export type AuthType = "password" | "phone" | "magicLink";
export type UserType =
  | "customer"
  | "vendor"
  | "driver"
  | "admin"
  | "staff"
  | "support";
export type ModelStatus =
  | "pending"
  | "cancelled"
  | "inactive"
  | "active"
  | "deleted"
  | "suspended"
  | "achieved"
  | "stockout"
  | "rejected"
  | "approved";
export type DriverStatus = "offline" | "available" | "on_delivery" | "on_break";
export type VerificationMethod = "code" | "link" | "token" | "otp";
export type VerificationType =
  | "email_verification"
  | "phone_verification"
  | "password_reset"
  | "two_factor_auth"
  | "passwordless_login"
  | "email_change"
  | "account_deletion"
  | "subscription_confirmation";
export type VerificationStatus =
  | "pending"
  | "verified"
  | "cancelled"
  | "expired";
export type IdentifierType = "email" | "phone";
export type ProductInternalGroup = "food" | "other";
export type ProductPreOrder = "none" | "preorder_only" | "mixed";
export type OrderType = "delivery" | "pickup" | "dine_in" | "pre_order";
export type OrderStatus =
  | "placed"
  | "confirmed"
  | "paid"
  | "preparing"
  | "ready"
  | "assigned"
  | "picked_up"
  | "served"
  | "delivered"
  | "completed"
  | "cancelled"
  | "refunded"
  | "disputed"
  | "returned"
  | "expired";
export type DeliveryType = "standard" | "express" | "scheduled";
export type DeliveryStatus =
  | "pending"
  | "confirmed"
  | "assigned"
  | "accepted"
  | "enroute_to_pickup"
  | "arrived_at_pickup"
  | "picked_up"
  | "in_transit"
  | "arrived_at_dropoff"
  | "delivered"
  | "completed"
  | "cancelled"
  | "rejected"
  | "failed"
  | "reassigned"
  | "returned_to_vendor"
  | "rescheduled"
  | "hold";
export type DeliveryFeePaymentMethod = "prepaid" | "cash_on_delivery";
export type LocationType = "pickup" | "dropoff" | "intermediate";
export type TransactionStatus =
  | "pending"
  | "successful"
  | "failed"
  | "cancelled"
  | "refunded"
  | "updated"
  | "processing";
export type TransactionType =
  | "payment"
  | "order"
  | "refund"
  | "transfer"
  | "withdrawal"
  | "subscription"
  | "deposit"
  | "commission"
  | "sale"
  | "bonus"
  | "adjustment";
export type AddressType =
  | "general"
  | "office"
  | "work"
  | "home"
  | "residential"
  | "commercial"
  | "warehouse"
  | "billing"
  | "shipping"
  | "pickup"
  | "return"
  | "others";
export type VehicleType = "bicycle" | "motorbike" | "taxi" | "van" | "truck";
export type DiscountType = "percentage" | "fixed_amount" | "payable_amount";
export type CouponStatus =
  | "pending"
  | "active"
  | "inactive"
  | "expired"
  | "archived"
  | "suspended";
export type CouponUsageStatus =
  | "pending"
  | "applied"
  | "completed"
  | "expired"
  | "cancelled"
  | "reversed"
  | "rejected";
export type CampaignType =
  | "seasonal"
  | "promotional"
  | "referral"
  | "loyalty"
  | "retention"
  | "cart_recovery"
  | "first_purchase"
  | "volume_discount";
export type CouponVisibility = "public" | "hidden" | "targeted" | "admin_only";
export type CouponFundingType = "platform" | "vendor" | "driver" | "hybrid";
export type DiscountTarget = "order" | "delivery";
export type CouponTargetType =
  | "vendor"
  | "product"
  | "category"
  | "driver"
  | "customer";
export type NotifyPlatformType = "mobile" | "web";
export type NotificationChannel =
  | "default"
  | "email"
  | "push"
  | "sms"
  | "in_app";
export type NotificationType =
  | "order"
  | "delivery"
  | "payment"
  | "vendor"
  | "system"
  | "security"
  | "support"
  | "marketing"
  | "updates"
  | "account"
  | "feedback"
  | "reminders"
  | "other"
  | "general"
  | "wallet";
export type NotificationPriority = "default" | "normal" | "high";
export type TicketPriority = "low" | "medium" | "high" | "urgent";
export type TicketStatus =
  | "open"
  | "in_progress"
  | "waiting_response"
  | "escalated"
  | "resolved"
  | "closed";
export type AuditSeverity = "INFO" | "WARN" | "ERROR" | "CRITICAL";
export type DataType = "string" | "number" | "boolean" | "json";
export type PaymentProvider =
  | "bank_account"
  | "card"
  | "orange_money"
  | "mobile_money"
  | "e_wallet"
  | "paypal"
  | "crypto";
export type AccountType = "individual" | "business";
export type KycStatus = "pending" | "verified" | "failed" | "cancelled";

export type CampaignAssetType =
  | "image"
  | "video"
  | "document"
  | "code_snippet"
  | "audio";

export type CampaignStatus =
  | "draft"
  | "scheduled"
  | "live"
  | "paused"
  | "completed"
  | "archived";

export type GoalType =
  | "revenue"
  | "leads"
  | "traffic"
  | "conversion"
  | "awareness";

// Using a Record or any for JSON metadata fields
export type JsonMetadata = Record<string, any>;

// ============= INTERFACES =============

export interface Auth {
  id: string;
  userId: string;
  type: AuthType;
  provider: string;
  providerId: string; // | null;
  password: string; // | null;
  createdAt: string; // Date;
  updatedAt: string; // Date;
  lastLogin: string; // Date // | null;

  // Relations
  user?: User;
}

export interface Waitlist {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string; // | null;
  businessName: string; // | null;
  source: string; // | null;
  campaign: string; // | null;
  notes: string; // | null;
  createdAt: string; // Date;
  updatedAt: string; // Date;
  status: ModelStatus;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string; // | null;
  type: UserType;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  avatarUrl: string; // | null;
  lastLogin: string; // Date // | null;
  dateOfBirth: string; // Date // | null;
  gender: string; // | null;
  createdAt: string; // Date;
  updatedAt: string; // Date;
  status: ModelStatus;

  _count: {
    orders: number;
  };

  // Relations
  auth?: Auth; // | null;
  roles?: RoleUser[];
  staffOf?: VendorStaff[];
  vendor?: Vendor; // | null;
  driver?: Driver; // | null;
  vendorRequests?: VendorRequest; // | null;
  driverRequests?: DriverRequest; // | null;
  reviews?: Review[];
  orders?: Order[];
  deliveries?: Delivery[];
  cart?: Cart; // | null;
  cartItems?: CartItem[];
  wishlists?: Wishlist[];
  categories?: Category[];
  verificationTokens?: VerificationToken[];
  couponUsages?: CouponUsage[];
  settings?: UserSettings; // | null;
  addresses?: Address[];
  pushTokens?: PushToken[];
  supportTickets?: SupportTicket[];
  auditLogs?: AuditLog[];
}

export interface UserSettings {
  id: string;
  userId: string;
  pushNotifications: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  inAppSounds: boolean;
  timezone: string;
  darkMode: boolean;
  preferredLanguage: string;
  shareUsageData: boolean;
  showOnlineStatus: boolean;
  textSize: string;
  highContrastMode: boolean;
  language: string; // | null;
  currency: string; // | null;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  user?: User;
}

export interface VerificationToken {
  id: string;
  userId: string | null;
  identifier: string;
  identifierType: IdentifierType;
  type: VerificationType;
  method: VerificationMethod;
  status: VerificationStatus;
  tokenHash: string;
  attempts: number;
  ipAddress: string | null;
  userAgent: string | null;
  device: string | null;
  expiresAt: string;
  verifiedAt: string | null;
  cancelledAt: string | null;
  lastSentAt: string | null;
  createdAt: string;
  updatedAt: string;

  // Relations
  user?: User;
}

export interface Vendor {
  id: string;
  userId: string;
  requestId: string;
  name: string;
  slug: string;
  bio: string; // | null;
  email: string; // | null;
  phone: string; // | null;
  cuisines: string[]; // | null;
  tags: string[]; // | null;
  type: string; // | null;
  isVerified: boolean;
  verifiedAt: string; // Date // | null;
  rating: number;
  score: number;
  grade: number;
  logoUrl: string; // | null;
  bannerUrl: string; // | null;
  isOpen: boolean;
  isHocker: boolean;
  status: ModelStatus;
  cx_group: ProductInternalGroup;
  createdAt: string; // Date;
  updatedAt: string; // Date;
  latitude: string; // | null;
  longitude: string; // | null;
  zoneKey: string; // | null;
  location: any; // | null;

  // Relations
  user?: User;
  request?: VendorRequest;
  products?: Product[];
  menus?: Menu[];
  addons?: Addon[];
  orders?: Order[];
  orderItems?: OrderItem[];
  drivers?: VendorDriver[];
  settings?: VendorSettings; // | null;
  reviews?: Review[];
  categories?: VendorCategory[];
  auditLogs?: AuditLog[];
  staff?: VendorStaff[];
  supportTickets?: SupportTicket[];
  deliveries?: Delivery[];
  addresses?: Address[];
  _count: {
    reviews: number;
    products: number;
    menus: number;
    addons: number;
    orders: number;
    deliveries: number;
    orderItems: number;
  };
}

export interface VendorStaff {
  id: string;
  vendorId: string;
  userId: string;

  status: ModelStatus;
  addedBy: string; // | null;
  addedOn: string; // Date;
  lastActiveAt: string; // Date // | null;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  vendor?: Vendor;
  user?: User;
  roles?: StaffRole[];
}

export interface StaffRole {
  id: string;
  staffId: string;
  roleId: string;
  createdAt: string; // Date;

  // Relations
  staff?: VendorStaff;
  role?: Role;
}
export interface VendorSettings {
  id: string;
  vendorId: string;
  businessHours: {
    // isOpen: boolean;
    day: string;
    open: string;
    close: string;
  }[];
  taxId?: string;
  payoutSchedule?: string;
  socialMedia?: {
    isActive: boolean;
    platform: string;
    url: string;
  }[];
  deliveryEnabled: boolean;
  deliveryOptions: {
    radius: number; // km
    minOrderAmount: number; // in store currency
    fee: number; // flat or base fee
    freeThreshold: number; // free delivery if order >= this
    estimatedTime: number; // in minutes
    pickupAvailable: boolean;
    notes?: string;
    deliveryMode?: "OWN_DRIVER" | "THIRD_PARTY" | "BOTH";
    scheduledDeliveryEnabled?: boolean;
  };
  orderOptions: {
    autoAccept: boolean;
    prepTimeAverage: number; // minutes
    takeAwayFee: number;
    maxOrdersPerHour: number;
    inventoryAlert: boolean;
    lowStockThreshold: number;
    orderLimitPerDay?: number;
    notes?: string;
    orderTypes?: OrderType[];
  };
  features: {
    loyalty: boolean;
    scheduledOrders: boolean;
    promotions: boolean;
  }[];
  notificationPrefs: {
    email: any;
    sms: any;
    push: any;
  };
  privacySettings: {
    showInSearch: boolean;
    showRating: boolean;
    showTotalOrders: boolean;
    allowMarketingEmails: boolean;
  };
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  vendor: Vendor;
}

export interface VendorRequest {
  id: string;
  userId: string;
  businessName: string;
  email: string;
  phone: string;
  vendorType: string; // | null;
  cuisine: string; // | null;
  businessType: string;
  establishedType: string;
  businessPlan: string; // | null;
  businessDetails: string;
  hasOnlineExp: string;
  onlineTools: string; // | null;
  country: string;
  city: string;
  state: string;
  town: string;
  street: string;
  postalCode: string;
  latitude: string; // | null;
  longitude: string; // | null;
  agreeMarketplace: boolean;
  agreeReturnPolicy: boolean;
  status: ModelStatus;
  createdAt: string; // Date;
  updatedAt: string; // Date;
  auditorId: string; // | null;
  notes: string; // | null;
  categories: any;

  // Relations
  user?: User;
  vendor?: Vendor; // | null;
  files?: MediaFile[];
}

export interface VendorCategory {
  id: string;
  vendorId: string;
  categoryId: string;

  // Relations
  vendor?: Vendor;
  category?: Category;
}

export interface Driver {
  id: string;
  userId: string;
  vendorId: string; // | null;
  requestId: string;
  vehicleId: string;
  name: string;
  slug: string;
  bio: string; // | null;
  email: string;
  phone: string;
  logoUrl: string; // | null;
  bannerUrl: string; // | null;
  isVerified: boolean;
  verificationDate: string; // Date // | null;
  isOnline: boolean;
  currentDeliveryId: string; // | null;
  state: DriverStatus;
  lastActiveAt: string; // Date // | null;
  rating: string;
  acceptanceRate: string;
  reviewCount: number;
  points: number;
  completedDeliveries: number;
  latitude: string; // | null;
  longitude: string; // | null;
  zoneKey: string; // | null;
  location: any; // | null;
  status: ModelStatus;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Counts
  _count: {
    deliveries: number;
  };
  // Relations
  user?: User;
  request?: DriverRequest;
  vehicle?: Vehicle;
  settings?: DriverSettings; // | null;
  vendorDrivers?: VendorDriver[];
  deliveries?: Delivery[];
  reviews?: Review[];
  auditLogs?: AuditLog[];
  supportTickets?: SupportTicket[];
  addresses?: Address[];
}

export interface DriverSettings {
  id: string;
  driverId: string;
  workSchedule: any; // | null;
  maxDeliveryRange: number;
  autoAcceptOrders: boolean;
  notifyNewOrders: boolean;
  notifyOrderUpdates: boolean;
  notifyPromotions: boolean;
  preferredPayoutMethod: string;
  payoutThreshold: string;
  insuranceDetails: any; // | null;
  licenseDetails: any; // | null;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  driver?: Driver;
}

export interface Delivery {
  id: string;
  userId: string;
  orderId: string;
  driverId: string; // | null;
  vendorId: string; // | null;
  status: DeliveryStatus;
  type: DeliveryType;
  pickedUpAt: string; // Date // | null;
  deliveredAt: string; // Date // | null;
  expiresAt: string; // Date // | null;
  assignedAt: string; // Date // | null;
  acceptedAt: string; // Date // | null;
  zoneKey: string; // | null;
  pickupTime: string; // Date // | null;
  actualPickupTime: string; // Date // | null;
  deliveryTime: string; // Date // | null;
  actualDeliveryTime: string; // Date // | null;
  distance: string; // | null;
  duration: number; // | null;
  actualDuration: number; // | null;
  instructions: string; // | null;
  proofOfDelivery: any; // | null;

  deliveryFee: string;
  discount: string;
  feePaymentMethod?: DeliveryFeePaymentMethod;
  feePaymentStatus?: TransactionStatus;
  feeCollectedAt?: string | null;
  pctcut: string; // | null;
  couponUsages?: CouponUsage[];
  // subtotal: string;
  // earnings: string;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  user?: User;
  order?: Order;
  driver?: Driver; // | null;
  vendor?: Vendor; // | null;
  locations?: DeliveryLocation[];
  history?: DeliveryStatusHistory[];
  media?: MediaFile[];
  supportTickets: SupportTicket[];
  scheduledWindows?: ScheduledDeliveryWindows;
  requirePickupCodeValidation?: boolean;
}

export interface ScheduledDeliveryWindows {
  prepStartAt: string;
  dispatchAt: string;
  startAt: string;
  deliveryTime: string;
  durationMinutes: number;
}

export interface DeliveryLocation {
  id: string;
  deliveryId: string;
  addressId: string; // | null;
  type: LocationType;
  sequence: number;
  address: string;
  latitude: string; // | null;
  longitude: string; // | null;
  instructions: string; // | null;
  arrivalTime: string; // Date // | null;
  actualArrivalTime: string; // Date // | null;
  departureTime: string; // Date // | null;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  delivery?: Delivery;
  addressRef?: Address; // | null;
}

export interface DeliveryStatusHistory {
  id: string;
  deliveryId: string;
  notes: string; // | null;
  status: DeliveryStatus;
  timestamp: string; // Date;
  location: any; // | null;
  meta: any; // | null;

  // Relations
  delivery?: Delivery;
}

export interface VendorDriver {
  id: string;
  vendorId: string;
  driverId: string;
  assignedAt: string; // Date;

  // Relations
  vendor?: Vendor;
  driver?: Driver;
}

export interface DriverRequest {
  id: string;
  userId: string;
  vehicleId: string;
  businessName: string;
  email: string;
  phone: string;
  serviceType: string;
  experience: string;
  hasOnlineExp: string;
  onlineTools: string; // | null;
  licensePlate: string; // | null;
  backgroundCheckConsent: boolean;
  backgroundCheckResults: any; // | null;
  trainingCertifications: any; // | null;
  country: string;
  city: string;
  state: string;
  town: string;
  street: string;
  postalCode: string;
  latitude: string; // | null;
  longitude: string; // | null;
  agreeMarketplace: boolean;
  status: ModelStatus;
  createdAt: string; // Date;
  updatedAt: string; // Date;
  auditorId: string; // | null;
  notes: string; // | null;

  // Relations
  user?: User;
  files?: MediaFile[];
  vehicle?: Vehicle;
  driver?: Driver; // | null;
}

// Product Variant interface (from Prisma schema)
export interface ProductVariant {
  id: string;
  productId: string;
  name: string;
  sku: string; // | null;
  price: string;
  quantity: number;
  soldCount: number; // | null;

  // Relations
  product?: Product;
  attributes?: ProductAttribute[];
  cart?: CartItem[];
  images?: MediaFile[];
  orderItems?: OrderItem[];
}

// Product Attribute interface (from Prisma schema)
export interface ProductAttribute {
  id: string;
  productId: string; // | null;
  variantId: string; // | null;
  key: string;
  value: string;
  displayOrder: number;
  isVisible: boolean;

  // Relations
  product?: Product; // | null;
  variant?: ProductVariant; // | null;
}

// Coupon interface (from Prisma schema)
export interface Coupon {
  id: string;
  code: string;
  creatorId: string;
  creatorType: UserType;
  discountType: DiscountType;
  discountValue: string;
  discountTarget: DiscountTarget;
  maxDiscount: string | null;
  minOrderValue: string | null;
  maxOrderValue: string | null;
  startsAt: string;
  expiresAt: string;
  status: CouponStatus;
  maxUsesGlobal: number | null;
  maxUsesPerUser: number;
  name: string;
  description: string | null;
  terms: string[] | null;
  visibility: CouponVisibility;
  channels: string[];
  campaignId: string | null;
  fundedBy: CouponFundingType;
  metadata: any | null;
  createdAt: string;
  updatedAt: string;

  // Relations
  targets: CouponTarget[];
  campaign?: Campaign | null;
  usages?: CouponUsage[];
  logs?: CouponAuditLog[];
  _count?: {
    usages: number;
    targets: number;
  };
}

export interface CouponTarget {
  id: string;
  couponId: string;
  type: CouponTargetType;
  targetId: string;
  name?: string | null;
  imageUrl?: string | null;
  createdAt: string;

  // Relations
  coupon?: Coupon;
}

export interface Product {
  id: string;
  vendorId: string;
  slug: string;
  name: string;
  description: string;
  fullDescription: string; // | null;
  tags: string[];
  currency: string;
  price: number;
  discount: number;
  rating: number;
  quantity: number;
  lowStockAlert: number;
  productSoldCount: number;
  sku: string; // | null;
  reorderLevel: number; // | null;
  reorderQuantity: number; // | null;
  cx_group: ProductInternalGroup;
  preOrderType: ProductPreOrder;
  minOrderQuantity: number;
  maxOrderQuantity: number; // | null;
  shippingInfo: any; // | null;
  metaTitle: string; // | null;
  metaDescription: string; // | null;
  metaKeywords: string; // | null;
  status: ModelStatus;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  vendor?: Vendor;
  categories?: ProductCategory[];
  variants?: ProductVariant[];
  menuItems?: MenuItem[];
  addons?: Addon[];
  orderItems?: OrderItem[];
  carts?: CartItem[];
  wishlists?: Wishlist[];
  images?: MediaFile[];
  attributes?: ProductAttribute[];
  _count: {
    addons: number;
  };
}

export interface ProductCategory {
  id: string;
  productId: string;
  categoryId: string;
  isPrimary: boolean;

  // Relations
  product?: Product;
  category?: Category;
}

export interface Review {
  id: string;
  reviewerType: UserType;
  userId: string; // | null;
  vendorId: string; // | null;
  driverId: string; // | null;
  reviewTo: UserType;
  orderId: string; // | null;
  isPlatform: boolean;
  rating: number;
  comment: string; // | null;
  images: any; // | null;
  isVerified: boolean;
  isHelpful: number;
  status: ModelStatus;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  order?: Order; // | null;
  vendor?: Vendor; // | null;
  driver?: Driver; // | null;
  user?: User; // | null;
}

export interface Order {
  id: string;
  number: string; // | null;
  code: string; // | null;
  pickupCode?: string; // | null;
  vendorId: string;
  userId: string;

  subtotal: string;
  discount: string;
  pctcut: string; // | null;
  // earnings: string;
  // total: string;
  type: OrderType;

  productCount: number;
  paymentStatus: TransactionStatus;
  paymentProvider: string; // | null;

  status: OrderStatus;

  customerNote: string; // | null;
  currency: string;
  preOrderable: boolean;
  preOrderDate: string; // Date // | null;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  vendor?: Vendor;
  user?: User;
  delivery?: Delivery; // | null;
  couponUsages?: CouponUsage[];
  items?: OrderItem[];
  statuses?: OrderStatusHistory[];
  reviews?: Review[];
  supportTickets: SupportTicket[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productVariantId: string;
  vendorId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: string;
  variantId: string;
  attributes: any;
  menuItemId: string;
  addons: CartAddon[];
  addonPrice: string;
  createdAt: string;
  updatedAt: string;

  // Relations
  order?: Order;
  product?: Product;
  productVariant?: ProductVariant;
  vendor?: Vendor;
}

export interface CartAddon {
  id: string;
  name: string;
  price: number;
  quantity: number;
  total: number;
}

export interface OrderStatusHistory {
  id: string;
  orderId: string;
  note: string; // | null;
  status: OrderStatus;
  timestamp: string; // Date;
  userVisible: boolean;
  meta: any; // | null;

  // Relations
  order?: Order;
}

export interface Cart {
  id: string;
  userId: string;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  user?: User;
  items?: CartItem[];
  couponUsages?: CouponUsage[];
}

export interface CartItem {
  id: string;
  cartId: string;
  userId: string;
  productId: string;
  vendorId: string; // | null;
  variantId: string; // | null;
  quantity: number;
  unitPrice: string;
  totalPrice: number;
  attributes: any; // | null;
  menuItemId: string; // | null;
  addons: any; // | null;
  addonPrice: number;
  createdAt: string; // Date;
  updatedAt: string; // Date;
  expiresAt: string; // Date // | null;

  // Relations
  cart?: Cart;
  product: Product;
  variant?: ProductVariant; // | null;
  user?: User;
  menuItem?: MenuItem; // | null;
}

export interface CouponUsage {
  id: string;
  couponId: string;
  userId: string;
  userType: UserType;
  orderId: string | null;
  cartId: string | null;
  discountAmount: string;
  status: CouponUsageStatus;
  validatedAt: string | null;
  metadata: any | null;
  createdAt: string;
  updatedAt: string;

  // Relations
  coupon: Coupon;
  user?: User;
  order?: Order | null;
  delivery?: Delivery | null;
  cart?: Cart | null;
}

export interface Campaign {
  id: string;
  creatorId: string;
  creatorType: UserType;
  name: string;
  description: string | null;
  type: CampaignType;
  isActive: boolean;
  priority: number;
  startsAt: string;
  expiresAt: string | null;
  metadata: any | null;
  createdAt: string;
  updatedAt: string;
  status: CampaignStatus; // Draft, Scheduled, Live, Paused, Completed

  // Budget & Performance Tracking
  budget?: string; // Decimal?       @db.Decimal(10, 2)
  currency: string; // String         @default("USD")
  goalValue?: number; // Float?         // Target metric value (e.g., 5000 leads)
  goalType: GoalType; // REVENUE, LEADS, TRAFFIC, CONVERSION

  // Attribution (UTM Parameters)
  utmSource?: string; // e.g., "newsletter"
  utmMedium?: string; // e.g., "email"
  utmContent?: string; // e.g., "banner-v1"

  // Audience Targeting (JSON for complex rules)
  targetRules?: JsonMetadata; // e.g., { "segments": ["VIP"], "region": "US" }

  // Relations
  assets: CampaignAsset[]; // New: images, videos, landing pages
  stats: CampaignStats; // New: aggregated performance
  coupons: Coupon[];
}

export interface CampaignAsset {
  id: string;
  campaignId: string;

  // Asset Details
  name?: string | null;
  altText?: string | null;
  type: CampaignAssetType;
  url: string; // Required for asset access

  // Placement Context
  location?: string | null;
  language: "en" | "fr";

  metadata?: JsonMetadata | null;
  createdAt: Date;

  // Relations (Optional based on query)
  campaign?: Campaign;
}

export interface CampaignStats {
  id: string;
  campaignId: string;

  // Core Metrics
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: string; // Represented as string for Decimal precision

  // Derived Rates
  ctr: number;
  roi: number;

  lastSyncedAt: Date;

  // Relations (Optional based on query)
  campaign?: Campaign;
}

export interface CouponAuditLog {
  id: string;
  couponId: string;
  actorId: string;
  actorType: UserType;
  actorName?: string;
  action: string;
  changes: any | null;
  reason: string | null;
  createdAt: string;

  // Relations
  coupon?: Coupon;
}

export interface Wishlist {
  id: string;
  userId: string;
  productId: string;
  note: string; // | null;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  user?: User;
  product?: Product;
}

export interface Address {
  id: string;
  userId: string; // | null;
  driverId: string; // | null;
  vendorId: string; // | null;
  street: string;
  city: string;
  state: string;
  town: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  latitude: string; // | null;
  longitude: string; // | null;
  geohash: string; // | null;
  plusCode: string; // | null;
  type: AddressType;
  label: string; // | null;
  instructions: string; // | null;
  landmark: string; // | null;
  isVerified: boolean;
  verificationMethod: string; // | null;
  addressQuality: number; // | null;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  user?: User; // | null;
  driver?: Driver; // | null;
  vendor?: Vendor; // | null;
  locations?: DeliveryLocation[];
}

export interface Vehicle {
  id: string;
  userId: string;
  updateUserId: string; // | null;
  type: VehicleType;
  label: string;
  status: ModelStatus;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  drivers?: Driver[];
  driverRequest?: DriverRequest[];
}

export interface Category {
  id: string;
  userId: string;
  parentId: string; // | null;
  name: string;
  slug: string;
  imageUrl: string; // | null;
  description: string; // | null;
  isRoot: boolean;
  depth: number;
  createdAt: string; // Date;
  updatedAt: string; // Date;
  status: ModelStatus;
  seoInfo: any; // | null;
  sortOrder: number;

  _count: {
    products: number;
  };

  // Relations
  user?: User;
  parent?: Category; // | null;
  children?: Category[];
  vendors?: VendorCategory[];
  products?: ProductCategory[];
}

export interface MediaFile {
  id: string;
  publicId: string; // | null;
  type: string;
  folder: string;
  name: string;
  size: string;
  mimeType: string;
  path: string;
  createdAt: string; // Date;
  updatedAt: string; // Date;
  isPublic: boolean;
  productId: string; // | null;
  productVariantId: string; // | null;
  vendorRequestId: string; // | null;
  driverRequestId: string; // | null;
  deliveryId: string; // | null;

  // Relations
  productImages?: Product; // | null;
  driverRequestImages?: DriverRequest; // | null;
  productVariantImages?: ProductVariant; // | null;
  vendorRequestImages?: VendorRequest; // | null;
  deliveryImages?: Delivery; // | null;
}

export interface Wallet {
  id: string;
  ownerId: string;
  ownerType: UserType;
  balance: string;
  currency: string;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  transactions?: Transaction[];
}

export interface Transaction {
  id: string;
  ownerId: string;
  ownerType: UserType;
  walletId: string; // | null;
  isSystem: boolean;
  currency: string;
  fromAmount: string; // | null;
  amount: string;
  description: string;
  provider: PaymentProvider;
  fees: string; // | null;
  exchangeRate: string; // | null;
  recurring: boolean; // | null;
  referenceId: string; // | null;
  metadata: any; // | null;
  transactionType: string; // | null;
  internalRefId: string; // | null;
  internalType: TransactionType;
  status: TransactionStatus;
  createdAt: string; // Date;
  updatedAt: string; // Date;
  completedAt: string; // Date // | null;
  failedAt: string; // Date // | null;
  canceledAt: string; // Date // | null;
  refundedAt: string; // Date // | null;

  // Relations
  wallet?: Wallet; // | null;
  events?: TransactionEvent[];
}

export interface TransactionEvent {
  id: string;
  referenceId: string; // | null;
  eventType: string; // | null;
  payload: any;
  status: string; // | null;
  provider: string; // | null;
  processedAt: string; // Date // | null;
  processed: boolean;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  transaction?: Transaction; // | null;
}

export interface Role {
  id: string;
  name: string;
  type: UserType;
  roleKey: string;
  description: string; // | null;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  users?: RoleUser[];
  staffRoles?: StaffRole[];
  permissions?: PermissionRole[];
}

export interface RoleUser {
  id: string;
  userId: string;
  roleId: string;

  // Relations
  user?: User;
  role?: Role;
}

export interface Permission {
  id: string;
  name: string;
  description: string; // | null;
  permissionKey: string; // | null;
  createdAt: string; // Date;
  updatedAt: string; // Date;
  group: string; // | null;

  // Relations
  roles?: PermissionRole[];
}

export interface PermissionRole {
  id: string;
  roleId: string;
  permissionId: string;

  // Relations
  role?: Role;
  permission?: Permission;
}

export interface PushToken {
  id: string;
  userId: string;
  deviceName: string; // | null;
  platform: NotifyPlatformType;
  token: string;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  user?: User;
}

export interface ANotification {
  id: string;
  userId: string;
  userType: UserType;
  isSystem: boolean;
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  platform: NotifyPlatformType;
  channel: NotificationChannel;
  sentAt: string; // Date // | null;
  isRead: boolean;
  readAt: string; // Date // | null;
  data: any; // | null;
  link: string; // | null;
  linkLabel: string; // | null;
  createdAt: string; // Date;
  expiresAt: string; // Date // | null;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string; // | null;
  creatorType: UserType;
  userId: string; // | null;
  vendorId: string; // | null;
  driverId: string; // | null;
  subject: string;
  description: string;
  category: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedTo: string; // | null;
  assignedAt: string; // Date // | null;
  resolution: string; // | null;
  resolvedAt: string; // Date // | null;
  closedAt: string; // Date // | null;
  orderId: string; // | null;
  deliveryId: string; // | null;
  attachments: any; // | null;
  tags: string; // | null;
  internalNotes: any; // | null;
  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  user?: User; // | null;
  vendor?: Vendor; // | null;
  driver?: Driver; // | null;
  messages?: SupportMessage[];
}

export interface SupportMessage {
  id: string;
  ticketId: string;
  message: string;
  isFromStaff: boolean;
  authorName: string;
  authorEmail: string; // | null;
  attachments: any; // | null;
  createdAt: string; // Date;

  // Relations
  ticket?: SupportTicket;
}

// ============= MISSING INTERFACES =============

export interface AuditLog {
  id: string;

  // Universal user tracking (works for ALL user types)
  userId?: string; // | null;
  userType?: UserType; // | null;

  // Context-specific IDs (optional based on action)
  vendorId?: string; // | null;
  driverId?: string; // | null;

  // Action details
  action: string;
  severity: AuditSeverity;

  // Resource tracking
  resourceType?: string; // | null;
  resourceId?: string; // | null;

  // Change tracking
  metadata?: any; // | null;
  changes?: any; // | null;
  details?: string; // | null;

  // Request context
  ipAddress?: string; // | null;
  userAgent?: string; // | null;
  requestPath?: string; // | null;
  requestMethod?: string; // | null;

  // Status
  success: boolean;
  errorMessage?: string; // | null;

  createdAt: string; // Date;

  // Relations
  user?: User; // | null;
  vendor?: Vendor; // | null;
  driver?: Driver; // | null;
}

export interface Addon {
  id: string;
  name: string;
  price: number; // Assuming Decimal is mapped as number

  itemId?: string; // | null;
  productId?: string; // | null; // Required for product-specific addons
  vendorId?: string; // | null; // Required for global addons to scope them to vendor
  menuId?: string; // | null;

  isGlobal: boolean; // Can be used across multiple menu items within vendor
  isAvailable: boolean;
  maxQuantity: number; // Optional: restrict how many a customer can add

  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  product?: Product; // | null;
  menuItem?: MenuItem; // | null;
  vendor?: Vendor; // | null;
  menu?: Menu; // | null;
}

export interface Menu {
  id: string;
  name: string;
  description?: string; // | null;
  vendorId: string;
  isActive: boolean;

  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  vendor?: Vendor; // | null;
  items?: MenuItem[];
  addons?: Addon[]; // Global addons scoped to this menu
}

export interface MenuItem {
  id: string;
  menuId: string;
  productId: string;
  isAvailable: boolean;

  createdAt: string; // Date;
  updatedAt: string; // Date;

  // Relations
  menu?: Menu; // | null;
  product?: Product; // | null;
  addons?: Addon[];
  cartItems?: CartItem[]; // Cart items using this menu item
}

export interface PaymentAccount {
  id: string;
  currency: string; // ISO-4217 (KES, UGX, GHS)
  name?: string;
  description?: string;
  isActive: boolean;

  status: ModelStatus;
  provider: PaymentProvider;

  createdAt: string | Date;
  updatedAt: string | Date;

  paymentMethods?: PaymentMethod[];
}

export interface PaymentMethod {
  id: string;

  userId: string;
  userType: UserType;

  paymentAccountId: string;

  details: Record<string, unknown>; // encrypted JSON
  metadata?: Record<string, unknown>;

  isDefault: boolean;
  verified: boolean;

  accountType: AccountType;
  kycStatus: KycStatus;
  status: ModelStatus;

  lastUsedAt?: string | Date;
  verificationDate?: string | Date;
  rejectionReason?: string;

  createdAt: string | Date;
  updatedAt: string | Date;

  paymentAccount?: PaymentAccount;
}

export interface Feedback {
  id: string;

  userId: string | null;
  vendorId: string | null;
  driverId: string | null;

  source: string;
  target: string;
  targetId: string | null;

  rating: number | null;

  category: string;
  message: string | null;

  createdAt: string; // Date;
  updatedAt: string; // Date;

  user?: User; // | null;
  vendor?: Vendor; // | null;
  driver?: Driver; // | null;
}
