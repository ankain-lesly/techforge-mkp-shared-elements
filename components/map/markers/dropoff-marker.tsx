import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { LocationCoords } from "@/@package/shared/types";
import React from "react";
import { FloatingCardPin, MapMarker } from "./map-marker";
import { getMarkerRoleTheme, MARKER_ANCHOR } from "./marker-styler";

interface Props {
  coordinate: LocationCoords;
  label?: string;
  identifier?: string;
}

/** Drop-off (customer) pin — secondary token, floating card style. */
export const DropoffMarker: React.FC<Props> = ({
  coordinate,
  label,
  identifier = "dropoff-marker",
}) => {
  const { colors } = useThemeColor();
  const theme = getMarkerRoleTheme("dropoff", colors);

  return (
    <MapMarker
      coordinate={coordinate}
      identifier={identifier}
      title={theme.title}
      description={theme.description}
      anchor={MARKER_ANCHOR.cardPin}
      zIndex={theme.zIndex}
      contentKey={`dropoff-${theme.fill}-${label ?? ""}`}>
      <FloatingCardPin
        fill={theme.fill}
        highlight={theme.highlight}
        iconName={theme.iconName}
        label={label}
      />
    </MapMarker>
  );
};

export default DropoffMarker;
