export interface CustomModalProps {
  visible?: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  animationType?: "slide" | "fade" | "scale";
  position?: "center" | "top" | "bottom";
  enableBackdropDismiss?: boolean;
  enableHaptics?: boolean;
  blurIntensity?: number;
  className?: string;
  backdropClassName?: string;
  autoClose?: boolean;
  autoCloseTime?: number;
  topInsets?: boolean;
  bottomInsets?: boolean;
  customBackdrop?: BackdropProps;
  // Keyboard avoidance props
  avoidKeyboard?: boolean;
  // hasTextInput?: boolean;
  // keyboardHeight?: number;
  // isKeyboardVisible?: boolean;
}

type BackdropProps = React.ComponentType<{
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
