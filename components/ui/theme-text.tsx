import { cn } from "@/@package/shared/lib/utils";
import { Text, TextProps } from "react-native";

export interface ThemeTextProps extends TextProps {
  /**
   * When true, enables selectable for copyable data/errors if not already set.
   * For important data or error messages, prefer passing selectable directly.
   * For numeric counters, pass style with fontVariant: 'tabular-nums'.
   */
  selectableByDefault?: boolean;
}

export function ThemeText({ children, selectableByDefault = false, ...props }: ThemeTextProps) {
  const selectable = props.selectable ?? (selectableByDefault ? true : undefined);
  return (
    <Text {...props} selectable={selectable} className={cn("text-foreground text-base_", props.className)}>
      {children}
    </Text>
  );
}
