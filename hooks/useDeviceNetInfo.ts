import NetInfo, {
  NetInfoState,
  NetInfoStateType,
} from "@react-native-community/netinfo";
import { useEffect, useState } from "react";

export default function useDeviceNetInfo(): NetInfoState {
  const [networkStatus, setNetworkStatus] = useState<NetInfoState>({
    isConnected: true,
    isInternetReachable: null,
    type: NetInfoStateType.cellular,
    details: {} as any,
  });

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      setNetworkStatus({
        ...state,
        isConnected: !!state.isConnected && !!state.isInternetReachable,
      });
    });

    // Cleanup the subscription on unmount
    return () => unsubscribe();
  }, []);

  return networkStatus;
}
