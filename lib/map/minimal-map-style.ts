import type { MapStyleElement } from "react-native-maps";

/** Hides POI, transit, and locality labels while keeping road geometry. */
export const HIDE_MAP_LABELS_STYLE: MapStyleElement[] = [
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  {
    featureType: "administrative.locality",
    elementType: "labels",
    stylers: [{ visibility: "off" }],
  },
];
