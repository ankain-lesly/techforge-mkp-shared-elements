import { cn } from "@/@package/shared/lib/utils";
import { Text, TextProps } from "react-native";

// export interface ThemeTextProps extends TextProps {
//   /**
//    * When true, enables selectable for copyable data/errors if not already set.
//    * For important data or error messages, prefer passing selectable directly.
//    * For numeric counters, pass style with fontVariant: 'tabular-nums'.
//    */
//   selectableByDefault?: boolean;
// }

export function ThemeText({ children, ...props }: TextProps) {
  return (
    <Text {...props} className={cn("text-foreground", props.className)}>
      {children}
    </Text>
  );
}
