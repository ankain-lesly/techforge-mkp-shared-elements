import { ActivityIndicator, View } from "react-native";

import { CustomModalProps } from "@/@package/shared/types/modal";

interface Props extends Partial<CustomModalProps> {
  visible: boolean;
  // title: string | React.ReactNode;
  // message: string;
  // handleConfirm: () => void;
  // buttonText: string;
  // showCloseButton?: boolean;
  // className?: string;
}

export default function GlobalLoadingModal({ children }: Props) {
  // Handle Android back button

  return (
    // <CustomModal
    //   visible={visible}
    //   animationType={"fade"}
    //   position={"center"}
    //   backdropClassName={backdropClassName}
    //   className={className}
    //   onClose={() => {}}>
    <View className="">
      {children ? children : <ActivityIndicator color={"white"} size="large" />}
    </View>
    // </CustomModal>
  );
}
