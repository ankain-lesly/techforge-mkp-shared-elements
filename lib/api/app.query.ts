import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { useQuery } from "@tanstack/react-query";

export const useAppHealth = () => {
  return useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      return await makeRequest("GET", "/healthz");
    },
  });
};

// >>>>>>>>>>>>>>>>>
// BACKEND API
// >>>>>>>>>>>>>>>>>

// --- Update Driver Online Status
export const updateDriverOnlineStatus = async (isOnline: boolean) => {
  return await makeRequest("PUT", "/driver/online-status", { isOnline });
};
