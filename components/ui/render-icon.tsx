import {
  Feather,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import { useThemeColor } from "../../hooks/useThemeColor";

export interface RenderIconProps {
  featherIcon?: keyof typeof Feather.glyphMap;
  ioniconsIcon?: keyof typeof Ionicons.glyphMap;
  materialIcon?: keyof typeof MaterialIcons.glyphMap;
  materialCommunityIcon?: keyof typeof MaterialCommunityIcons.glyphMap;
  color?: string;
  size?: number;
}

export const RenderIcon = ({ color, size = 16, ...props }: RenderIconProps) => {
  const { colors } = useThemeColor();
  const iconProps = {
    size,
    color: color || colors.foregroundMuted,
  };

  if (props.materialIcon)
    return <MaterialIcons name={props.materialIcon} {...iconProps} />;
  if (props.materialCommunityIcon)
    return (
      <MaterialCommunityIcons
        name={props.materialCommunityIcon}
        {...iconProps}
      />
    );
  if (props.ioniconsIcon)
    return <Ionicons name={props.ioniconsIcon} {...iconProps} />;
  if (props.featherIcon)
    return <Feather name={props.featherIcon} {...iconProps} />;
};
