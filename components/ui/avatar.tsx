import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import { Href, router } from "expo-router";
import { Image, Pressable, View, ViewProps } from "react-native";

interface Props extends ViewProps {
  uri?: string | null;
  href?: Href;
  size?: number;
}

export default function Avatar({
  uri,
  href,
  size,
  className,
  style = {},
  ...props
}: Props) {
  return (
    <Pressable onPress={href ? () => router.push(href) : undefined}>
      <View
        style={
          [style,
            size
              ? {
                width: size,
                height: size,
              }
              : {}
          ]
        }
        {...props}
        className={cn(
          "bg-background-secondary border border-border h-12 w-12 rounded-full overflow-hidden",
          className,
        )}
      >
        {uri ? (
          <Image
            source={{ uri }}
            resizeMode="cover"
            className="w-full h-full"
          />
        ) : (
          <View className="w-full h-full items-center justify-center">
            <Feather name="user" size={20} color="#6B7280" />
          </View>
        )}
      </View>
    </Pressable>
  );
}
