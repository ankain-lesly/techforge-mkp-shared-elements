// App Configurations

import { getPaymentMethodLogo } from "../lib/payment.util";
import { PaymentProvider } from "../types/schema";

export const BOTTOM_TABBAR_HEIGHT = 58;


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
