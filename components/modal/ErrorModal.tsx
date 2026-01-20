import { Feather } from "@expo/vector-icons";
import { Modal, Text, TouchableOpacity, View } from "react-native";

type ErrorModalProps = {
  visible: boolean;
  title: string;
  message: string;
  buttonText?: string;
  onClose: () => void;
  onRetry?: () => void;
};

export default function ErrorModal({
  visible,
  title,
  message,
  buttonText = "Close",
  onClose,
  onRetry,
}: ErrorModalProps) {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}>
      <View className="flex-1 bg-black/50 justify-center items-center p-4">
        <View className="bg-light rounded-xl w-full max-w-sm p-6">
          {/* Error Icon */}
          <View
            // animation="bounceIn"
            // duration={1000}
            className="items-center mb-4">
            <View className="w-20 h-20 rounded-full bg-red-100 items-center justify-center">
              <Feather name="alert-triangle" size={40} color="#EF4444" />
            </View>
          </View>

          {/* Title */}
          <Text
            // animation="fadeInUp"
            // delay={300}
            className="text-xl font-bold text-dark-soft text-center mb-2">
            {title}
          </Text>

          {/* Message */}
          <Text
            // animation="fadeInUp"
            // delay={500}
            className="text-dark-soft text-center mb-6">
            {message}
          </Text>

          {/* Buttons */}
          <View
          //  animation="fadeInUp"
          // delay={700}
          >
            {onRetry ? (
              <View className="flex-row gap-x-2">
                <TouchableOpacity
                  className="flex-1 bg-light-soft rounded-lg py-3 items-center"
                  onPress={onClose}>
                  <Text className="font-medium text-dark">{buttonText}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  className="flex-1 bg-red-500 rounded-lg py-3 items-center"
                  onPress={onRetry}>
                  <Text className="font-medium text-dark">Try Again</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                className="bg-red-500 rounded-lg py-3 items-center"
                onPress={onClose}>
                <Text className="font-medium text-dark">{buttonText}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
