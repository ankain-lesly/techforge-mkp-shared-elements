import { Feather } from "@expo/vector-icons";
import { MTN_MOMOLogo, OrangeMoneyLogo } from "../assets/images";
import { PaymentProvider } from "../types/schema";


// Helper functions
export const getPaymentMethodIcon = (
  provider: PaymentProvider
): keyof typeof Feather.glyphMap => {
  switch (provider) {
    case "mobile_money":
    case "orange_money":
      return "smartphone";
    case "bank_account":
      return "credit-card";
    case "card":
      return "credit-card";
    case "e_wallet":
      return "credit-card";
    case "paypal":
      return "dollar-sign";
    case "crypto":
      return "dollar-sign";
    default:
      return "credit-card";
  }
};

export const getPaymentMethodLogo = (provider: PaymentProvider) => {
  switch (provider) {
    case "mobile_money":
      return MTN_MOMOLogo;
    case "orange_money":
      return OrangeMoneyLogo;
    case "bank_account":
    case "card":
    case "e_wallet":
    case "paypal":
    case "crypto":
    default:
      return null;
  }
};

interface PaymentProviderProps {
  id: PaymentProvider;
  logo: any;
  label: string;
  color: string;
  isActive?: boolean;
}

export const MOMO_PROVIDERS: PaymentProviderProps[] = [
  {
    id: "mobile_money",
    logo: getPaymentMethodLogo("mobile_money"),
    label: "MTN MoMo",
    color: "#FFCC00",
  },
  {
    id: "orange_money",
    logo: getPaymentMethodLogo("orange_money"),
    label: "Orange Money",
    color: "#FF6600",
  },
] as const;

export const getPaymentMethodSubtitle = (
  provider: PaymentProvider,
  details?: any
): string => {
  switch (provider) {
    case "mobile_money":
      return details?.phoneNumber
        ? `****${details.phoneNumber.slice(-4)}`
        : "MTN Mobile Money";
    case "orange_money":
      return details?.phoneNumber
        ? `****${details.phoneNumber.slice(-4)}`
        : "Orange Money";
    case "bank_account":
      return details?.accountNumber
        ? `****${details.accountNumber.slice(-4)}`
        : "Bank Account";
    case "card":
      return details?.cardNumber
        ? `****${details.cardNumber.slice(-4)}`
        : "Credit/Debit Card";
    case "e_wallet":
      return "Digital Wallet";
    case "paypal":
      return "PayPal Account";
    case "crypto":
      return "Cryptocurrency";
    default:
      return "Payment Method";
  }
};



export const getPaymentProviders = () => MOMO_PROVIDERS;

// export const getPaymentMethodColor = (provider: PaymentProvider): string => {
//   switch (provider) {
//     case "mtn_mobile_money":
//       return "#FFC107"; // Yellow (MTN brand color)
//     case "orange_money":
//       return "#FF8C00"; // Orange (Orange brand color)
//     case "bank_account":
//       return "#3B82F6"; // Blue
//     case "card":
//       return "#8B5CF6"; // Purple
//     case "e_wallet":
//       return "#F59E0B"; // Yellow
//     case "paypal":
//       return "#1E40AF"; // Blue
//     case "crypto":
//       return "#F97316"; // Orange
//     default:
//       return "#6B7280"; // Gray
//   }
// };
