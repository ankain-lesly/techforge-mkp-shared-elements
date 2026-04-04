import {
  Feather,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import { DeliveryStatusConfigProps } from "../../lib/delivery-utils";

// Only use icon, color, and iconFamily from DeliveryStatusConfigProps
export const RenderIcon = ({
  icon,
  color,
  iconFamily,
  // Accepts optional size prop (default 14), even though not from interface
  size = 14,
}: Pick<DeliveryStatusConfigProps, "icon" | "color" | "iconFamily"> & {
  size?: number;
}) => {
  const iconProps = {
    name: icon || ("home" as any),
    size: size,
    color: color || "grey",
  };

  switch (iconFamily) {
    case "MaterialIcons":
      return <MaterialIcons {...iconProps} />;
    case "MaterialCommunityIcons":
      return <MaterialCommunityIcons {...iconProps} />;
    case "Ionicons":
      return <Ionicons {...iconProps} />;
    case "Feather":
      return <Feather {...iconProps} />;
    // default:
    // return <MaterialIcons {...iconProps} />;
  }
};
