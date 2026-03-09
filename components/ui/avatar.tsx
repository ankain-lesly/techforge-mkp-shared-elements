import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import { Image, View, ViewProps } from "react-native";

interface Props extends ViewProps {
  uri?: string | null;
}

export default function Avatar({ uri, ...props }: Props) {
  return (
    <View
      {...props}
      className={cn(
        "bg-background-secondary border border-foreground-muted h-12 w-12 rounded-full overflow-hidden",
        props.className
      )}>
      {uri ? (
        <Image source={{ uri }} resizeMode="cover" className="w-full h-full" />
      ) : (
        <View className="w-full h-full items-center justify-center">
          <Feather name="user" size={20} color="#6B7280" />
        </View>
      )}
    </View>
  );
}
