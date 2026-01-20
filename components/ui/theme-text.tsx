import { cn } from "@/@package/shared/lib/utils";
import { Text, TextProps } from "react-native";

export function ThemeText({ children, ...props }: TextProps) {
  return (
    <Text {...props} className={cn("text-dark text-base", props.className)}>
      {children}
    </Text>
  );
}
