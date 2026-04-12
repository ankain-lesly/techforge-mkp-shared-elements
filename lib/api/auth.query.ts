import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { ModelStatus, User, UserType, Vendor } from "@/@package/shared/types/schema";
import { useMutation, useQuery } from "@tanstack/react-query";

export interface VendorContext {
  vendorId: string;
  staffId: string;
  status: ModelStatus;
  roles: string[];
  permissions: string[];
}

interface AuthVendorResponse {
  user: User & {
    vendorContext?: VendorContext;
    needsVendorSelection?: boolean;
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

type ChangePasswordFormData = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};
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

// POST /api/v1/auth/login
export const useUserLogin = () => {
  return useMutation({
    mutationFn: async (payload: unknown) =>
      makeRequest<{
        user: User;
        tokens: {
          accessToken: string;
          refreshToken: string;
        };
      }>("POST", `/auth/login`, payload),
  });
};

// POST /api/v1/auth/login
export const useVendorLogin = () => {
  return useMutation({
    mutationFn: async (payload: unknown) =>
      makeRequest<AuthVendorResponse>(
        "POST",
        `/auth/login?type=vendor`,
        payload
      ),
  });
};
// Change Password
export const useChangePasswordMutation = () => {
  return useMutation({
    mutationFn: async (payload: ChangePasswordFormData) =>
      await makeRequest<{ user: User; agent: Vendor }>(
        "POST",
        "/auth/change-password",
        payload
      ),
  });
};

// Forgot Password
export const useForgotPasswordMutation = () => {
  return useMutation({
    mutationFn: async (payload: any) =>
      await makeRequest<any>("POST", "/auth/forgot-password", payload),
  });
};

// Reset Password
export const useResetPasswordMutation = () => {
  return useMutation({
    mutationFn: async (payload: any) =>
      await makeRequest<{ type: UserType }>(
        "POST",
        "/auth/reset-password",
        payload
      ),
  });
};

// Verify Reset Password Token
export const useVerifyResetPasswordToken = (token: string) => {
  return useQuery({
    queryKey: ["auth", "verify-token"],
    queryFn: async () => {
      return await makeRequest<any>("POST", "/auth/verify-token", { token });
    },
    enabled: !!token,
  });
};

// POST /api/v1/auth/login
export const useUserSignUp = () => {
  return useMutation({
    mutationFn: async (payload: unknown) =>
      makeRequest<{
        user: User;
        tokens: {
          accessToken: string;
          refreshToken: string;
        };
      }>("POST", "/auth/register", payload),
  });
};

// --- Social auth (backend: /auth/social-signin, /auth/social-signin/validate) ---

export type SocialSignInPayload = {
  email: string;
  name: string;
  image?: string;
  provider: string;
  providerAccountId: string;
  phone?: string;
};

export type SocialSignInResponse = {
  user: User & {
    vendorContext?: VendorContext;
    needsVendorSelection?: boolean;
  };
  tokens: { accessToken: string; refreshToken: string };
};

export const useSocialSignIn = () => {
  return useMutation({
    mutationFn: async (payload: SocialSignInPayload) =>
      makeRequest<SocialSignInResponse>("POST", "/auth/social-signin", payload),
  });
};

export type SocialSignInValidatePayload = {
  email: string;
  providerAccountId: string;
};

export const useSocialSignInValidate = () => {
  return useMutation({
    mutationFn: async (payload: SocialSignInValidatePayload) =>
      makeRequest<SocialSignInResponse>(
        "POST",
        "/auth/social-signin/validate",
        payload
      ),
  });
};
