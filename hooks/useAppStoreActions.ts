import { useAuth } from "@/@package/shared/stores/auth-store";
import NotificationService from "@/lib/services/notification";
import { useCallback, useState } from "react";
import { useLeeModal } from "../components/modal/core/lee-modal-hook";
import { useAppStore } from "../stores/app-store";
import useDeviceNetInfo from "./useDeviceNetInfo";

export default function useAppStoreActions() {
  const modal = useLeeModal();
  const isAppStoreOnline = useAppStore((s) => s.isOnline);
  const setIsOnline = useAppStore((s) => s.setIsOnline);
  const { user } = useAuth();
  const { isConnected } = useDeviceNetInfo();

  // States
  const [isOnlineUpdating, setIsOnlineUpdating] = useState(false);

  // TODO: Check if users location is enabled if driver.
  const updateOnlineStatus = useCallback(
    async (isOnline: boolean) => {
      if (!isConnected && isOnline) {
        return modal.alert({
          title: "No Connection",
          message: "Check your connection to go online ⚠️",
        });
      }

      setIsOnlineUpdating(true);
      // setIsOnline(isOnline);

      // Update Event handlers
      // -- Send Backend Request
      // -- Web Socket Event

      // Sent Targeted Message based on user type
      if (isOnline) {
        const isDriver = user?.type === "driver";

        modal.success({
          title: "Welcome Back Online 🥳",
          message: isDriver
            ? "You can start accepting deliveries now"
            : "Nice, let's continue with our journey",

          // continueText: ""
        });
        NotificationService.schedule({
          title: "Online & Active",
          body: " Visit your deliveries page. Every delivery is an opportunity to excel! ⭐ \n\n You're not just delivering packages, you're delivering happiness!",
          priority: "hight",
          data: {
            type: "delivery",
          },
        });
      } else {
        NotificationService.schedule({
          title: "Offline",
          body: "You are now offline ⚠️",
          priority: "hight",
        });
      }

      setTimeout(() => {
        setIsOnlineUpdating(false);
        setIsOnline(isOnline);
      }, 2000);
    },
    [modal, setIsOnline, user?.type, isAppStoreOnline, isConnected],
  );

  return {
    online: {
      isUpdating: isOnlineUpdating,
      isOnline: isAppStoreOnline,
      goOnline: () => updateOnlineStatus(true),
      update: updateOnlineStatus,
    },
  };
}
