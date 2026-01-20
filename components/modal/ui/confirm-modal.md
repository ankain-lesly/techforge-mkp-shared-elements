import Button from "@/components/ui/button";
import {
  CustomModal,
  CustomModalFooter,
  CustomModalWrapper,
} from "@/components/ui/custom-modal";
import { CustomModalProps } from "@/types/modal.types";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

interface Props extends Omit<CustomModalProps, "children"> {
  title: string | React.ReactNode;
  message: string;
  handleConfirm: () => void;
  buttonText: string;
  icon?: keyof typeof Ionicons.glyphMap;
}
export default function ConfirmModal({
  title,
  message,
  handleConfirm,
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
              className={`flex-1 rounded-full bg-light-soft active:bg-muted/20`}
              textClassName="text-dark"
              size="md"
              onPress={onClose}
              text="Cancel"
            />

            <Button
              className={`flex-1 rounded-full bg-theme/40 active:bg-theme/20`}
              textClassName="text-dark"
              size="md"
              onPress={handleConfirm}
              text={buttonText}
            />
          </CustomModalFooter>
        }>
        <View className="items-center justify-between mb-2">
          {icon && (
            <View className="w-16 h-16 bg-light-soft rounded-full items-center justify-center mb-4">
              <Ionicons name={icon} size={28} color={"#6b7280"} />
            </View>
          )}

          {typeof title === "string" ? (
            <Text className="text-2xl font-bold text-center text-dark">
              {title}
            </Text>
          ) : (
            <View className="w-full">{title}</View>
          )}
        </View>
        <Text className="text-dark-soft text-g leading-6 text-center">
          {message}
        </Text>
      </CustomModalWrapper>
    </CustomModal>
  );
}
