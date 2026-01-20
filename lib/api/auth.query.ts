import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { User } from "@/@package/shared/types/schema";
import { useMutation } from "@tanstack/react-query";

// POST /api/v1/auth/login
export const useDriverLogin = () => {
  return useMutation({
    mutationFn: async (payload: unknown) =>
      makeRequest<{
        user: User;
        tokens: {
          accessToken: string;
          refreshToken: string;
        };
      }>("POST", "/auth/driver/login", payload),
  });
};
