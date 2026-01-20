import { Feather } from "@expo/vector-icons";
import { Modal, Text, TouchableOpacity, View } from "react-native";

type ConfirmationModalProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmType?: "primary" | "danger" | "success";
  onConfirm: () => void;
  onCancel: () => void;
  icon?: string;
};

export default function ConfirmationModal({
  visible,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmType = "primary",
  onConfirm,
  onCancel,
  icon,
}: ConfirmationModalProps) {
  const getConfirmButtonStyle = () => {
    switch (confirmType) {
      case "danger":
        return "bg-red-500";
      case "success":
        return "bg-green-700";
      case "primary":
      default:
        return "bg-green-800";
    }
  };

  const getIconColor = () => {
    switch (confirmType) {
      case "danger":
        return "#EF4444";
      case "success":
        return "#10B981";
      case "primary":
      default:
        return "#3B82F6";
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onCancel}>
      <View className="flex-1 bg-black/50 justify-center items-center p-4">
        <View className="bg-light rounded-xl w-full max-w-sm p-4">
          {/* Icon */}
          <View className="items-center mb-4">
            <View className="w-16 h-16 rounded-full bg-light-soft items-center justify-center">
              <Feather
                // name={icon}
                name={icon || "check-circle"}
                size={32}
                color={getIconColor()}
              />
            </View>
          </View>

          {/* Title */}
          <Text className="text-xl font-bold text-dark-soft text-center mb-2">
            {title}
          </Text>

          {/* Message */}
          <Text className="text-dark-soft text-center mb-6">{message}</Text>

          {/* Buttons */}
          <View className="flex-row gap-x-2">
            <TouchableOpacity
              className="flex-1 bg-light-soft rounded-lg py-3 items-center"
              onPress={onCancel}>
              <Text className="font-medium text-dark">{cancelText}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={`flex-1 ${getConfirmButtonStyle()} rounded-lg py-3 items-center`}
              onPress={onConfirm}>
              <Text className="font-medium text-dark">{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
