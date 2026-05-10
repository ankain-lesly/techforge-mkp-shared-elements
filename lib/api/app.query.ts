import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { AuditLog } from "@/@package/shared/types/schema";
import { useQuery } from "@tanstack/react-query";

export const useAppHealth = () => {
  return useQuery({
    queryKey: ["health"],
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

// Audit Log | Recent Activities
export const useGetAuditLogs = (filter = "") => {
  return useQuery({
    queryKey: ["audit-logs", filter].filter(Boolean),
    queryFn: async () => {
      return await makeRequest<AuditLog[]>("GET", `/audit-logs?${filter}`);
    },
  });
};
