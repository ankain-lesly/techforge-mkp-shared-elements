import { a_thousandth, cn } from "@/@package/shared/lib/utils";
import { Text, View } from "react-native";

// Xaf
export function RenderXAF({ className }: { className?: string }) {
  return (
    <Text className={cn("text-xs text-foreground-primary font-bold", className)}>
      XAF
    </Text>
  );
}

interface CardProps {
  xafClassName?: string;
  containerClassName?: string;
  amtClassName?: string;
  amount?: string | number;
  reverse?: boolean;
  toFixed?: boolean;
  amtStyle?: any;
}
// Xaf Card
export function RenderXAFCard({
  xafClassName,
  containerClassName,
  amtClassName,
  amount = 0,
  reverse,
  toFixed,
  amtStyle,
}: CardProps) {
  return (
    <View
      className={cn(
        "flex-row items-center gap-x-1",
        reverse ? "flex-row-reverse justify-end" : "flex-row",
        containerClassName
      )}>
      <RenderXAF className={xafClassName} />
      <Text
        className={cn("font-bold text-foreground-primary text-lg", amtClassName)}
        style={amtStyle}>
        {a_thousandth(amount, toFixed)}
      </Text>
    </View>
  );
}
