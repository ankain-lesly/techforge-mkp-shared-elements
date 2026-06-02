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

/** Pickup (store / restaurant) pin — primary token, anchored at the tip. */
export const PickupMarker: React.FC<Props> = ({
  coordinate,
  label,
  identifier = "pickup-marker",
}) => {
  const { colors } = useThemeColor();

  return (
    <MapMarker
      coordinate={coordinate}
      identifier={identifier}
      title="Pickup"
      description="Restaurant / store pickup location"
      anchor={{ x: 0.5, y: 1 }}
      zIndex={3}
      contentKey={`pickup-${colors.primary}-${label ?? ""}`}
    >
      <MarkerPin
        color={colors.primary}
        label={label}
        glyph={<Ionicons name="storefront" size={15} color={colors.primary} />}
      />
    </MapMarker>
  );
};

export default PickupMarker;
