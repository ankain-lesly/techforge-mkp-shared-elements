import { cn } from "@/@package/shared/lib/utils";
import { CustomModalProps } from "@/@package/shared/types/modal";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import React, { ReactNode, useMemo } from "react";
import {
  Platform,
  Pressable,
  TouchableOpacity,
  View,
  ViewProps,
} from "react-native";
import Animated from "react-native-reanimated";
import { useThemeColor } from "../../hooks/useThemeColor";
import { useModalProvider } from "../../providers/modal-provider";
import { ThemeText } from "./theme-text";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Custom Modal Backdrop

type DefaultBackdropProps = {
  onPress?: () => void;
  className?: string;
  blurIntensity?: number;
  blurTint?: CustomModalProps["blurTint"];
};

export const DefaultBackdrop = ({
  className,
  onPress,
  blurIntensity = 20,
  blurTint = "systemMaterial",
  ...props
}: DefaultBackdropProps) => (
  <AnimatedPressable {...props} className="absolute inset-0" onPress={onPress}>
    {Platform.OS === "ios" ? (
      <BlurView
        intensity={blurIntensity}
        tint={blurTint}
        className={cn("absolute inset-0", className)}
      />
    ) : (
      <View
        className={cn("absolute inset-0 bg-black/60", className)}
        // style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
      />
    )}
  </AnimatedPressable>
);

function extractSlots(children?: ReactNode) {
  let contentElements: ReactNode[] = [];
  let footerElement: ReactNode | null = null;
  let isCompound = false;

  // Iterate through all children
  React.Children.forEach(children, (child) => {
    // console.log({ CHILDD: child });
    if (React.isValidElement(child)) {
      // Check the displayName to identify our compound components
      // (Fallback to child.type.name in case displayName isn't set, though it should be)
      const childName =
        (child.type as any)?.displayName || (child.type as any)?.name;

      if (childName === "CustomModalFooter") {
        footerElement = child;
        isCompound = true;
      } else if (childName === "CustomModalContent") {
        contentElements.push(child);
        isCompound = true;
      } else {
        // If it's a normal React element (div, span, etc.), treat it as content
        contentElements.push(child);
      }
    }
  });

  // If no compound components were found, the raw children ARE the content
  return {
    content: isCompound ? contentElements : children,
    footer: footerElement,
    isCompound,
  };
}

interface WrapperProps extends ViewProps {
  className?: string;
  title?: string;
  subTitle?: string;
  nudge?: boolean;
  centerTitle?: boolean;
  contentClassName?: string;
  children: ReactNode;
  footer?: ReactNode;
  closeBtn?: boolean;
}

// Custom Modal Wrapper (borderCurve: continuous for native look per building-native-ui)
export const CustomModalWrapper = ({
  className,
  contentClassName,
  children,
  footer: footerProp,
  style,
  title,
  centerTitle,
  subTitle,
  nudge,
  closeBtn,
  ...props
}: WrapperProps) => {
  const { activeModal } = useModalProvider();
  const { hideModal } = useModalProvider();
  const { colors } = useThemeColor();
  // const insets = useSafeAreaInsets();

  // const [footerHeight, setFooterHeight] = useState(0);

  const { content, footer: slotFooter } = useMemo(
    () => extractSlots(children),
    [children],
  );

  // slot footer wins, fallback to prop
  const footer = slotFooter ?? footerProp;

  const isBottomSheet =
    activeModal?.props?.position === "bottom" &&
    activeModal?.props?.className?.includes("px-0");

  const renderCloseBtn = (absolute = false) => {
    return (
      closeBtn && (
        <TouchableOpacity
          onPress={() => hideModal()}
          className={`w-10 h-10 items-center bg-card rounded-full justify-center ${absolute ? "absolute top-4 right-4" : ""}`}>
          <Feather name="x" size={20} color={colors.foregroundSecondary} />
        </TouchableOpacity>
      )
    );
  };

  return (
    <View
      className={cn(
        "bg-card dark:bg-background-primary rounded-t-3xl rounded-b-3xl issue__shadow-lg ring-2 ring-blue-300/10 border border-foreground/10",
        isBottomSheet && "rounded-t-3xl rounded-b-none border-b-0",
        // isBottomSheet && pb-safe
        className,
      )}
      style={[
        Platform.OS === "ios" && { borderCurve: "continuous" as const },
        style,
      ]}
      {...props}>
      {nudge && (
        <View className="self-center w-10 h-1 rounded-full bg-foreground/20 mt-4" />
      )}

      {title && (
        <View
          className={cn(
            "flex-row items-center px-6 py-4 justify-between border-b_border-border",
            // centerTitle ? "justify-center" : "",
          )}>
          {centerTitle && <View className="size-10" />}
          <View>
            <ThemeText
              className={cn(
                "text-xl font-normal text-foreground",
                centerTitle && "text-center",
              )}>
              {title}
            </ThemeText>
            {subTitle && (
              <ThemeText
                className={cn(
                  "text-xs text-foreground-muted font-semibold tracking-wider",
                  centerTitle && "text-center",
                )}>
                {subTitle}
              </ThemeText>
            )}
          </View>

          {centerTitle && !closeBtn && <View className="size-10" />}
          {renderCloseBtn()}
        </View>
      )}

      {/* KEYBOARD SAFE AREA */}

      {/* :Content */}
      <View
        className={cn(
          "px-6 py-6",
          isBottomSheet && !footer && "pb-safe __-offset-4",
          isBottomSheet && footer && "pb-0",
          title && "pt-0",
          contentClassName,
        )}>
        {content}
      </View>
      {/* Close BTN */}
      {!title && renderCloseBtn(true)}

      {/* <View onLayout={(e) => setFooterHeight(e.nativeEvent.layout.height)}> */}
      {footer}
      {/* </View> */}
    </View>
  );
};

type SlotProps = {
  children: ReactNode;
  className?: string;
};

const ModalContent = ({ children }: SlotProps) => <>{children}</>;

ModalContent.displayName = "CustomModalContent";

const ModalFooter = ({ children, className }: SlotProps) => (
  <CustomModalFooter className={className}>{children}</CustomModalFooter>
);
ModalFooter.displayName = "CustomModalFooter";

CustomModalWrapper.Content = ModalContent;
CustomModalWrapper.Footer = ModalFooter;

// ============  Compound Components Ends ==============

interface CustomModalFooterProps extends ViewProps {
  children: ReactNode;
}
// Custom Modal Footer (borderCurve: continuous for native look)
export const CustomModalFooter = ({
  className,
  children,
  style,
  ...props
}: CustomModalFooterProps) => {
  const { activeModal } = useModalProvider();
  const isBottomSheet =
    activeModal?.props?.position === "bottom" &&
    activeModal?.props?.className?.includes("px-0");

  return (
    <View
      {...props}
      className={cn(
        "px-6 py-2 border-t border-t-border bg-card rounded-b-2xl gap-0.5",
        isBottomSheet && "pb-safe-offset-2",
        // isBottomSheet && "rounded-b-none",
        className,
      )}
      style={[
        Platform.OS === "ios" && { borderCurve: "continuous" as const },
        style,
      ]}>
      {children}
    </View>
  );
};
