import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import Button from "../ui/button";
import { CustomModalFooter, CustomModalWrapper } from "../ui/custom-modal";

// type SuccessModalProps = {
//   visible: boolean;
//   title: string;
//   message: string;
//   buttonText?: string;
//   onClose: () => void;
//   autoClose?: boolean;
//   autoCloseTime?: number;
// };

// export default function SuccessModal({
//   visible,
//   title,
//   message,
//   buttonText = "Continue",
//   onClose,
//   autoClose = false,
//   autoCloseTime = 3000,
// }: SuccessModalProps) {
//   useEffect(() => {
//     let timer: NodeJS.Timeout;
//     if (visible && autoClose) {
//       timer = setTimeout(() => {
//         // log("Auto Closing Success modal");
//         onClose();
//       }, autoCloseTime);
//       // log("Starting Success modal timer");
//     }

//     return () => {
//       if (timer) clearTimeout(timer);
//     };
//   }, [visible, autoClose, autoCloseTime, onClose]);

//   return (
//     <Modal
//       visible={true}
//       transparent={true}
//       animationType="fade"
//       onRequestClose={onClose}>
//       <View className="flex-1 bg-black/50 justify-center items-center p-4">
//         <View className="bg-light rounded-xl w-full max-w-sm p-6">
//           {/* Success Icon */}
//           <Animatable.View
//             animation="bounceIn"
//             duration={1000}
//             className="items-center mb-4">
//             <View className="w-20 h-20 rounded-full bg-green-100 items-center justify-center">
//               <Feather name="check" size={40} color="#10B981" />
//             </View>
//           </Animatable.View>

//           {/* Title */}
//           <Animatable.Text
//             animation="fadeInUp"
//             delay={300}
//             className="text-xl font-bold text-dark-soft text-center mb-2">
//             {title}
//           </Animatable.Text>

//           {/* Message */}
//           <Animatable.Text
//             animation="fadeInUp"
//             delay={500}
//             className="text-dark-soft text-center mb-6">
//             {message}
//           </Animatable.Text>

//           {/* Button */}
//           <Animatable.View animation="fadeInUp" delay={700}>
//             <TouchableOpacity
//               className="bg-green-700 rounded-lg py-3 items-center"
//               onPress={onClose}>
//               <Text className="font-medium text-dark">{buttonText}</Text>
//             </TouchableOpacity>
//           </Animatable.View>
//         </View>
//       </View>
//     </Modal>
//   );
// }

interface SuccessModalContentProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  buttonText?: string;
  onClose: () => void;
}

export function SuccessModalContent({
  icon = "checkmark-circle",
  title,
  message,
  buttonText = "Continue",
  onClose,
}: SuccessModalContentProps) {
  return (
    <CustomModalWrapper
      className=""
      footer={
        <CustomModalFooter>
          <Button size="md" onPress={onClose} className="" text={buttonText} />
        </CustomModalFooter>
      }>
      <View className="items-center mb-2">
        <View className="w-16 h-16 bg-green-200/50 rounded-full items-center justify-center mb-2">
          <Ionicons name={icon} size={42} color="#16a34a" />
        </View>
        <Text className="text-xl font-bold text-dark text-center">{title}</Text>
      </View>
      <Text className="text-dark-soft text-base leading-6 text-center">
        {message}
      </Text>
    </CustomModalWrapper>
  );
}
