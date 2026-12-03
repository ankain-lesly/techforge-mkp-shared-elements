import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { LocationCoords } from "@/@package/shared/types";
import React from "react";
import { FloatingCardPin, MapMarker } from "./map-marker";
import { getMarkerRoleTheme, MARKER_ANCHOR } from "./marker-styler";

interface Props {
  coordinate: LocationCoords;
  label?: string;
  identifier?: string;
  /** Vendor logo shown in the pickup card when available. */
  logoUrl?: string | null;
}

/** Pickup (store / restaurant) pin — primary token, floating card style. */
export const PickupMarker: React.FC<Props> = ({
  coordinate,
  label,
  identifier = "pickup-marker",
  logoUrl,
}) => {
  const { colors } = useThemeColor();
  const theme = getMarkerRoleTheme("pickup", colors);
  // const hasLogo = Boolean(logoUrl?.trim());
  // const [logoReady, setLogoReady] = useState(!hasLogo);

  // useEffect(() => {
  //   setLogoReady(!hasLogo);
  // }, [hasLogo, logoUrl]);

  return (
    <MapMarker
      coordinate={coordinate}
      identifier={identifier}
      title={theme.title}
      description={theme.description}
      anchor={MARKER_ANCHOR.cardPin}
      zIndex={theme.zIndex}
      // holdTracking={hasLogo && !logoReady}
      contentKey={`pickup-${theme.fill}-${label ?? ""}`}>
      <FloatingCardPin
        fill={theme.fill}
        highlight={theme.highlight}
        iconName={theme.iconName}
        label={label}
        logoUrl={logoUrl}
        // onLogoLoad={() => setLogoReady(true)}
        // onLogoError={() => setLogoReady(true)}
      />
    </MapMarker>
  );
};

export default PickupMarker;
