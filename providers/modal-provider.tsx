import React, {
  createContext,
  ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";
import { StyleSheet, View } from "react-native";

// Modal Registry
interface ModalItem {
  id: string;
  modalComponent: React.ComponentType<any>;
  component: React.ComponentType<any>;
  props: any;
  priority: number;
}

interface ModalContextType {
  showModal: (
    id: string,
    modalComponent: React.ComponentType<any>,
    component: React.ComponentType<any>,
    props: any,
    priority?: number,
  ) => void;
  hideModal: (id?: string) => void;
  hideAllModals: () => void;
  modals: ModalItem[];
  activeModal?: ModalItem;
  // getModals: () => ModalItem[];
  // getActiveModal?: () => ModalItem;
}

export const ModalContext = createContext<ModalContextType | null>(null);

export const useModalProvider = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModalProvider must be used within ModalProvider");
  }
  return context;
};

interface ModalProviderProps {
  children: ReactNode;
}

export const LeeModalProvider: React.FC<ModalProviderProps> = ({
  children,
}) => {
  const [modals, setModals] = useState<ModalItem[]>([]);

  const showModal = (
    id: string,
    modalComponent: React.ComponentType<any>,
    component: React.ComponentType<any>,
    props: any,
    priority: number = 1000,
  ) => {
    setModals((prev) => {
      // console.log({
      //   prev: prev?.map(p => ({
      //     ...p,
      //     props: {
      //       ...props,
      //       data: undefined,
      //     }

      //   }))
      // })
      // Remove existing modal with same id
      const filtered = prev.filter((modal) => modal.id !== id);

      // // TODO: Ensure no duplicates for the same modal component
      // const previous = prev[prev.length - 1]
      // log({
      //   display: previous?.component,
      //   current: modalComponent,
      // })
      // if (previous && previous.component === component) return prev;

      // Add new modal with priority sorting
      const newModals = [
        ...filtered,
        { id, modalComponent, component, props, priority },
      ];

      // Sort by priority (higher numbers on top)
      // return newModals.sort((a, b) => b.priority - a.priority);
      return newModals;
    });
  };

  const hideModal = (id?: string) => {
    setModals((prev) => {
      // If no ID provided, remove the last modal in the stack
      if (!id && prev.length > 0) {
        return prev?.slice(0, -1);
      }
      // Otherwise filter out the modal with matching ID
      return prev.filter((modal) => modal.id !== id);
    });
  };

  const hideAllModals = () => {
    setModals([]);
  };

  // const getModals = () => {
  //   return modals;
  // };

  // const getActiveModal = () => {
  //   return modals[modals.length - 1];
  // };

  const activeModal = useMemo(() => {
    return modals[modals.length - 1];
  }, [modals]);

  return (
    <ModalContext.Provider
      value={{ showModal, hideModal, hideAllModals, modals, activeModal }}>
      {children}

      {/* Render all modals at the root level */}
      {modals.map(
        ({ id, component: Component, modalComponent: Modal, props }) => {
          const handleClose = () => {
            props.onClose?.();
            // hideModal(id);
          };

          const handleOnComplete = (...args: any[]) => {
            props.onComplete?.(...args);
            setTimeout(() => {
              hideModal(id);
            }, 200);
          };

          return (
            // <Modal
            //   key={id}
            //   visible={true}
            //   transparent={true}
            //   animationType="fade"
            //   statusBarTranslucent={true}
            //   hardwareAccelerated={true}>
            //   <View
            //     style={{
            //       flex: 1,
            //       backgroundColor: "transparent",
            //       zIndex: 99999, // Highest possible z-index
            //     }}>

            <View
              key={id}
              style={{
                // position: "absolute",
                ...StyleSheet.absoluteFill,
                // flex: 1,
                backgroundColor: "transparent",
                zIndex: 99999, // Highest possible z-index
              }}>
              <Modal
                {...props}
                data={props?.data ?? {}}
                visible={props.visible || true}
                // onClose={handleClose}
                enableBackdropDismiss={
                  props.type !== "loading" || props.enableBackdropDismiss
                }
                enableHaptics={props.type !== "loading"}>
                <Component
                  {...props}
                  onClose={handleClose}
                  onComplete={handleOnComplete}
                  modalId={id}
                />
              </Modal>
            </View>

            //     </View>
            //     </Modal>
          );
        },
      )}
      {/* <View className="px-4 py-1 bg-foreground" style={{ marginBottom: 30 }}>
        <Text className="text-background text-center">Modals: {modals.length}</Text>
      </View> */}
    </ModalContext.Provider>
  );
};
