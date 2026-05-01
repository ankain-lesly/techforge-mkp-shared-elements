import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { shadows } from "@/@package/shared/lib/styles.util";
import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import { View } from "react-native";

interface Props {
  icon: keyof typeof Feather.glyphMap;
  variant: any;
  children?: React.ReactNode;
}

export const CustomRouteMarker = ({
  icon = "map-pin",
  variant = "origin",
  children,
}: Props) => {
  const { colors } = useThemeColor();

  return (
    // Outer container for the marker structure
    // Positioning is set absolutely to mimic a map marker anchor point (bottom center)
    <View className="relative bg-destructive rounded-2xl flex-1 items-center justify-center">
      {/* <View className="items-center absolute"> */}
      {/* 1. Body: The Icon Container */}
      <View
        className={`left-0 top-0 absolute rounded-2xl p-1 ${variant === "origin" ? "bg-primary" : "bg-destructive"}`}
        style={shadows.md}>
        {/* Badge */}
        <View className="flex-row items-center justify-center bg-white size-9 rounded-2xl">
          {children || <Feather name={icon} size={16} color={colors.foreground} />}
        </View>
      </View>

      {/* 2. Pin: Connecting element */}
      {/* <View className={`absolute z-10 border-destructive size-2 ${pinClass}`} /> */}

      {/* 3. Dot: The Anchor Point (Centered at the very bottom) */}
      <View
        className={cn(
          `absolute bottom-0 z-10 -mb-1.5 w-3 h-3 rounded-full -mt-0.5 border-2 border-background shadow-md`
        )}
      />
    </View>
  );
};
