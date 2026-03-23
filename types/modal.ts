import { ViewStyle } from "react-native";

export interface CustomModalProps {
  visible?: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  animationType?: "slide" | "fade" | "scale";
  position?: "center" | "top" | "bottom";
  enableBackdropDismiss?: boolean;
  /** When true, back button and backdrop press will not close the modal (e.g. during auth/processing). */
  preventDismiss?: boolean;
  enableHaptics?: boolean;
  blurIntensity?: number;
  className?: string;
  contentClassName?: string;
  backdropClassName?: string;
  autoClose?: boolean;
  autoCloseTime?: number;
  topInsets?: boolean;
  bottomInsets?: boolean;
  customBackdrop?: BackdropProps;
  /**
   * Preset presentation. "bottomFullScreen" = bottom position, slide animation,
   * full width, no horizontal padding (px-0), no bottom insets (flush to bottom).
   * Overrides position, animationType, className (merged with px-0 w-full), bottomInsets when set.
   */
  presentation?: "default" | "bottomFullScreen";
  // Keyboard avoidance props
  avoidKeyboard?: boolean;
  // hasTextInput?: boolean;
  // keyboardHeight?: number;
  // isKeyboardVisible?: boolean;
  blurTint?:
    | "light"
    | "dark"
    | "default"
    | "systemMaterial"
    | "systemThinMaterial"
    | "systemUltraThinMaterial"
    | "systemThickMaterial"
    | "systemChromeMaterial"
    | "prominent"
    | "extraLight";
}

type BackdropProps = React.ComponentType<{
  style?: ViewStyle;
  onPress: () => void;
  className?: string;
  blurIntensity?: number;
}>;
export interface UseModalReturn {
  visible: boolean;
  show: () => void;
  hide: () => void;
  toggle: () => void;
}
