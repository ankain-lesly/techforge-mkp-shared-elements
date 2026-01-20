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
      // console.log(" >>> NETINFO STATE <<<");
      // console.log(JSON.stringify(state, null, 2));
      setNetworkStatus({
        ...state,
      });
    });

    // Cleanup the subscription on unmount
    return () => unsubscribe();
  }, []);

  return networkStatus;
}
