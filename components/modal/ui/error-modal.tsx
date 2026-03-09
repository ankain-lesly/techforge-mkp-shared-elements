import Button from "@/@package/shared/components/ui/button";
import {
  CustomModal,
  CustomModalFooter,
  CustomModalWrapper,
} from "@/@package/shared/components/ui/custom-modal";
import { CustomModalProps } from "@/@package/shared/types/modal";
import { Feather, Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

interface Props extends Omit<CustomModalProps, "children"> {
  title: string | React.ReactNode;
  message: string;
  onRetry: () => void;
  buttonText: string;
  icon?: keyof typeof Ionicons.glyphMap;
}
export default function ErrorModal({
  title,
  message,
  onRetry,
  buttonText,
  icon,
  visible,
  onClose,
  animationType,
  position,
  ...props
}: Props) {
  return (
    <CustomModal
      visible={visible}
      onClose={onClose}
      animationType={animationType}
      position={position}
      {...props}>
      <CustomModalWrapper
        footer={
          <CustomModalFooter className={`flex flex-row justify-between gap-6`}>
            <Button
              className={`flex-1 rounded-full bg-background-primary active:bg-foreground-muted/20`}
              textClassName="text-foreground"
              size="md"
              onPress={onClose}
              text="Cancel"
            />

            {onRetry && (
              <Button
                className={`flex-1 rounded-full bg-destructive active:bg-primary/20`}
                textClassName="text-white"
                size="md"
                onPress={onRetry}
                text={buttonText}
              />
            )}
          </CustomModalFooter>
        }>
        <View className="">
          {/* Error Icon */}
          <View className="items-center mb-2">
            <View className="w-20 h-20 rounded-full bg-destructive/20 items-center justify-center">
              <Feather name="alert-triangle" size={40} color="#EF4444" />
            </View>
          </View>

          {/* Title */}
          {title && (
            <Text className="text-xl font-bold text-foreground-primary text-center mb-2">
              {title}
            </Text>
          )}

          {/* Message */}
          <Text
            // animation="fadeInUp"
            // delay={500}
            className={`text-foreground-primary text-center ${!title ? "text-base_" : "text-_"}`}>
            {message}
          </Text>
        </View>
      </CustomModalWrapper>
    </CustomModal>
  );
}
