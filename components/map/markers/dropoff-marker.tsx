import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { LocationCoords } from "@/@package/shared/types";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { MapMarker, MarkerPin } from "./map-marker";

interface Props {
  coordinate: LocationCoords;
  label?: string;
  identifier?: string;
}

/** Drop-off (customer) pin — accent/secondary token, anchored at the tip. */
export const DropoffMarker: React.FC<Props> = ({
  coordinate,
  label,
  identifier = "dropoff-marker",
}) => {
  const { colors } = useThemeColor();

  return (
    <MapMarker
      coordinate={coordinate}
      identifier={identifier}
      title="Drop-off"
      description="Customer delivery location"
      anchor={{ x: 0.5, y: 1 }}
      zIndex={3}
      contentKey={`dropoff-${colors.secondary}-${label ?? ""}`}
    >
      <MarkerPin
        color={colors.secondary}
        label={label}
        glyph={<Ionicons name="flag" size={15} color={colors.secondary} />}
      />
    </MapMarker>
  );
};

export default DropoffMarker;
