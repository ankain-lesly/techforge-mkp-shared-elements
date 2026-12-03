import { a_thousandth, getTimeAgo } from "@/@package/shared/lib/utils";
import { PaymentProvider, Transaction } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";

export const TransactionCard = ({ payout }: { payout: Transaction }) => {
  // const modal = useLeeModal()
  const getStatusColor = (status: typeof payout.status) => {
    switch (status.toLowerCase()) {
      case "completed":
      case "success":
        return { bg: "bg-green-100", text: "text-green-700", icon: "#10B981" };
      case "pending":
      case "processing":
        return {
          bg: "bg-yellow-100",
          text: "text-yellow-700",
          icon: "#F59E0B",
        };
      case "failed":
      case "cancelled":
        return { bg: "bg-red-100", text: "text-red-700", icon: "#EF4444" };
      default:
        return { bg: "bg-gray-100", text: "text-gray-700", icon: "#6B7280" };
    }
  };

  const getProviderIcon = (provider: PaymentProvider) => {
    // switch (provider) {
    //   case 'mtn':
    //   case 'mtn_mobile_money':
    //     return 'smartphone';
    //   case 'orange':
    //   case 'orange_money':
    //     return 'smartphone';
    //   case 'bank':
    //   case 'bank_account':
    //     return 'credit-card';
    //   default:
    //     return 'credit-card';
    // }
    switch (provider) {
      case "mobile_money":
        return "smartphone";
      case "orange_money":
        return "smartphone";
      case "bank_account":
        return "credit-card";
      default:
        return "credit-card";
    }
  };

  const isWithdrawal =
    payout.internalType?.toLowerCase().includes("withdraw") ||
    payout.internalType?.toLowerCase().includes("payout") ||
    payout.internalType?.toLowerCase().includes("commission") ||
    payout.internalType?.toLowerCase().includes("transfer");

  const getAmountColor = () => {
    if (isWithdrawal) {
      return "text-destructive"; // Red color for withdrawals
    }
    return "text-foreground"; // Default color for deposits/earnings
  };

  const getAmountPrefix = () => {
    if (isWithdrawal) {
      return "-"; // Minus sign for withdrawals
    }
    return ""; // Plus sign for deposits/earnings
  };

  const getAmountIcon = () => {
    if (isWithdrawal) {
      return "arrow-down-right"; // Down arrow for withdrawals
    }
    return "arrow-up-right"; // Up arrow for deposits/earnings
  };

  const statusColors = getStatusColor(payout.status);
  const providerIcon = getProviderIcon(payout.provider);
  const amountColor = getAmountColor();
  const amountPrefix = getAmountPrefix();
  const amountIcon = getAmountIcon();

  // const handleTxActions = () => {
  //   modal.show({
  //     component: TxActionMenu,
  //     className: 'px-0',
  //     animationType: "slide",
  //     data: payout,
  //     position: 'bottom',
  //     bottomInsets: false,
  //   })
  // }

  return (
    <TouchableOpacity
    // onLongPress={() =>
    //   router.push({
    //     pathname: "/transactions/transactions-modal",
    //     params: payout as any,
    //   })
    // }
    >
      <View className="rounded-2xl p-5 issue__shadow-sm mb-2 border border-border bg-card">
        {/* Header Row */}
        <View className="flex-row items-start justify-between mb-4">
          <View className="flex-row items-center flex-1">
            <View
              className="w-12 h-12 rounded-xl items-center justify-center mr-4"
              style={{ backgroundColor: statusColors.icon + "20" }}>
              <Feather
                name={providerIcon as any}
                size={20}
                color={statusColors.icon}
              />
            </View>
            <View className="flex-1">
              <View className="flex-row items-center">
                <Feather
                  name={amountIcon as any}
                  size={16}
                  color={isWithdrawal ? "#EF4444" : "#10B981"}
                />
                <Text className={`${amountColor} font-bold text-lg ml-2`}>
                  {amountPrefix}
                  {a_thousandth(payout.amount)} XAF
                </Text>
              </View>
              <View className="flex-row items-center gap-2">
                <Text className="text-foreground-primary text-sm mt-1">
                  {getTimeAgo(payout.completedAt || payout.createdAt)}
                </Text>
                <View className="flex-row items-center">
                  <Feather name="tag" size={14} color="#6B7280" />
                  <Text className="text-foreground-primary text-sm ml-2 font-medium">
                    {payout.internalType}
                  </Text>
                </View>
              </View>
            </View>
          </View>
          <View className={`px-3 py-1.5 rounded-full ${statusColors.bg}`}>
            <Text
              className={`${statusColors.text} font-semibold text-xs uppercase tracking-wide`}>
              {payout.status}
            </Text>
          </View>
        </View>

        {/* Description */}
        <View className="mb-3 flex-row items-center justify-between gap-2">
          <Text
            className="text-foreground-primary text-sm leading-5 flex-1"
            numberOfLines={2}>
            {payout.description}
          </Text>

          {/* Provider */}
          <View className="flex-row items-center">
            <Feather name="smartphone" size={14} color="#6B7280" />
            <Text className="text-foreground-primary text-sm ml-2 font-medium capitalize">
              {payout.provider.replace("_", " ")}
            </Text>
          </View>
        </View>

        {/* Footer Row */}
        <View className="flex-row items-center justify-between pt-3 border-t border-background-secondary">
          <View className="flex-row items-center">
            <Feather name="percent" size={14} color="#6B7280" />
            <Text className="text-foreground-primary text-sm ml-2">
              Fees: {payout.fees} XAF
            </Text>
          </View>
          <View className="flex-row items-center">
            <Feather name="clock" size={14} color="#6B7280" />
            <Text className="text-foreground-primary text-sm ml-2">
              {new Date(payout.createdAt).toLocaleDateString()} at{" "}
              {new Date(payout.createdAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// actions include, copy id, transaction status, etc for a better UX
// const TxActionMenu = ({ data }: LeeModalProps) => {
//   const [copied, setCopied] = useState(false);
//   const tx = data as Transaction

//   const handleCopyId = async () => {
//     await Clipboard.setStringAsync(tx.id);
//     setCopied(true);
//     setTimeout(() => setCopied(false), 1500);
//   };

//   return (
//     <CustomModalWrapper>
//       <View className="px-5 pt-4 pb-safe">
//         {/* HEADER */}
//         <Text className="text-lg font-bold text-foreground mb-4">
//           Transaction Actions
//         </Text>

//         {/* PRIMARY ACTION */}
//         <TouchableOpacity
//           onPress={handleCopyId}
//           accessibilityRole="button"
//           className="flex-row items-center justify-between bg-background border border-background rounded-xl px-4 py-3 mb-5"
//         >
//           <View className="flex-row items-center">
//             <Feather
//               name={copied ? "check-circle" : "copy"}
//               size={18}
//               color="#3b82f6"
//             />
//             <Text className="ml-3 text-blue-600 font-semibold">
//               {copied ? "Transaction ID Copied" : "Copy Transaction ID"}
//             </Text>
//           </View>

//           <Text className="text-xs text-foreground-primary ml-3">
//             {tx.id.slice(0, 10)}…
//           </Text>
//         </TouchableOpacity>

//         {/* SECTION LABEL */}
//         <Text className="text-xs uppercase tracking-wide text-foreground-primary mb-3">
//           Transaction details
//         </Text>

//         {/* INFO CARD */}
//         <View className="bg-background rounded-xl px-4 py-3 gap-y-3">
//           {/* Status */}
//           <View className="flex-row items-center">
//             <Feather name="info" size={16} color="#6366f1" />
//             <Text className="ml-3 text-foreground-primary">
//               Status
//               <Text className="font-semibold capitalize text-foreground">
//                 {" "}• {tx.status}
//               </Text>
//             </Text>
//           </View>

//           {/* Date & Time */}
//           <View className="flex-row items-center">
//             <Feather name="clock" size={16} color="#6B7280" />
//             <Text className="ml-3 text-foreground-primary">
//               {new Date(tx.createdAt).toLocaleDateString()} at{" "}
//               {new Date(tx.createdAt).toLocaleTimeString([], {
//                 hour: "2-digit",
//                 minute: "2-digit",
//               })}
//             </Text>
//           </View>

//           {/* Amount */}
//           <View className="flex-row items-center">
//             <Feather name="dollar-sign" size={16} color="#22c55e" />
//             <Text className="ml-3 text-foreground-primary">
//               Amount
//               <Text className="font-bold text-foreground">
//                 {" "}• {tx.amount} XAF
//               </Text>
//             </Text>
//           </View>
//         </View>
//       </View>
//     </CustomModalWrapper>
//   );
// }
