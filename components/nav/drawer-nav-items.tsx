import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import { Href, router, usePathname } from "expo-router";
import { ReactNode } from "react";
import { Text, TouchableOpacity, View } from "react-native";

export interface DrawerNavItemProps {
  name: string;
  icon: keyof typeof Feather.glyphMap;
  path?: Href;
  badge?: ReactNode;
  onPress?: () => void;
}

export interface DrawerNavSectionProps {
  title?: string;
  isLast?: boolean;
  items: DrawerNavItemProps[];
  icon?: keyof typeof Feather.glyphMap;
  variant?: "default" | "business" | "driver";
}

export const DrawerNavSection = ({
  title,
  items,
  isLast,
  icon,
  variant = "default",
}: DrawerNavSectionProps) => {
  const { colors } = useThemeColor();
  const pathname = usePathname();

  // variant setup
  return (
    <View
      className={`mb-4 ${!isLast ? `border-b border-foreground-muted/20 pb-4` : ``}`}
    >
      {/* Item */}
      {title && (
        <View className="flex-row items-center gap-4 mb-3 px-4">
          {/* {icon && (
            <Feather name={icon} size={18} color="#6B7280" className="mr-2" />
          )} */}
          <Text className="text-sm font-bold text-foreground-primary capitalize tracking-wide">
            {title}
          </Text>
        </View>
      )}
      <View className="">
        {items.map((item, index) => (
          <TouchableOpacity
            key={index}
            onPress={() =>
              item.path ? router.push(item.path) : item.onPress?.()
            }
            className={cn(
              `flex-row items-center py-0.5 px-2 rounded-xl`,
              pathname === item.path && "bg-foreground/5",
              items.length - 1 !== index && " mb-1",
            )}
          >
            <View
              className={`rounded-lg w-10 h-10 items-center justify-center mr-2 ${
                pathname !== item.path ? "" : ""
              }`}
            >
              <Feather
                name={item.icon}
                size={18}
                color={
                  pathname === item.path
                    ? colors.foreground
                    : colors.foregroundMuted
                }
              />
            </View>
            <View className="flex-1">
              <Text
                className={`font-medium ${
                  pathname === item.path
                    ? "text-foreground"
                    : "text-foreground-muted"
                }`}
              >
                {item.name}
              </Text>
            </View>
            {typeof item.badge === "number"
              ? item.badge > 0 && (
                  <View className="bg-destructive rounded-full px-2 py-1 min-w-5 items-center">
                    <Text className="text-white text-xs font-bold">
                      {item.badge > 99 ? "99+" : item.badge}
                    </Text>
                  </View>
                )
              : item.badge}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};
