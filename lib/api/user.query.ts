import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { useAuth } from "@/@package/shared/stores/auth-store";
import { CartItem, User, Vendor } from "@/@package/shared/types/schema";
import { useMutation, useQuery } from "@tanstack/react-query";

// Change Password
type ChangePasswordFormData = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};
export const useChangePassword = () => {
  return useMutation({
    mutationFn: async (payload: ChangePasswordFormData) =>
      await makeRequest<{ user: User; agent: Vendor }>(
        "POST",
        "/auth/change-password",
        payload,
      ),
  });
};

export const useGetUser = (id?: string) => {
  return useQuery({
    queryKey: ["users", id],
    queryFn: async () => {
      return await makeRequest<User>("GET", `/users/${id}`);
    },
  });
};

/**
 * Get current user profile
 * Endpoint: GET /users/me
 */
export const useGetCurrentUser = () => {
  const updateUser = useAuth((s) => s.updateUser);

  return useQuery({
    queryKey: ["users", "me"],
    queryFn: async () => {
      const data = await makeRequest<User>("GET", "/users/me");
      if (data) {
        const { vendor, driver, ...user } = data;
        updateUser(user);
      }
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export interface OrderTypesGrowth {
  delivery: number;
  dine_in: number;
  pickup: number;
  pre_order: number;
}
export interface UserDashboardStats {
  totalSpent: number;
  totalOrders: number;
  favoriteVendors: number;
  avgOrderValue: number;
  spentGrowth: number;
  ordersGrowth: number;
  vendorsGrowth: number;
  avgOrderGrowth: number;
  orderTypes: {
    delivery: number;
    pickup: number;
    dine_in: number;
    pre_order: number;
  };
  orderTypesGrowth: OrderTypesGrowth;
  // deliveryTypesGrowth: {
  //   delivery: number;
  //   pickup: number;
  //   dine_in: number;
  //   pre_order: number;
  // };
}

// Analytics
export const useGetUserAnalytics = () => {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ["user-analytics"],
    queryFn: async () => {
      return await makeRequest<UserDashboardStats>(
        "GET",
        `/analytics/users/stats`,
      );
    },
    enabled: isAuthenticated,
  });
};

/**
 * Upload user profile photo
 * Endpoint: POST /users/profile-photo
 */
export const useUploadUserProfilePhoto = () => {
  const updateUser = useAuth((s) => s.updateUser);

  return useMutation({
    mutationFn: async (formData: FormData) =>
      await makeRequest<User>("POST", "/users/profile-photo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    onSuccess: (response) => {
      if (response) {
        const { vendor, driver, ...user } = response;
        updateUser(user);
      }
    },
  });
};

/**
 * Update user profile
 * Endpoint: PUT /users/profile
 */
export const useUpdateUserProfile = () => {
  const updateUser = useAuth((s) => s.updateUser);

  return useMutation({
    mutationFn: async (data: Partial<User>) =>
      await makeRequest<User>("PUT", "/users/profile", data),
    onSuccess: (response) => {
      if (response) {
        const { vendor, driver, ...user } = response;
        updateUser(user);
      }
    },
  });
};

export interface AppInitializeProps {
  user: User;
  cart: CartItem[];
  // wishlist: WishlistItem[];
  // notifications: { unreadCount: number; data: ANotification[] };
  // orders: Order[];
  // products: Product[];
  // vendors: Vendor[];
}

// Create product
export const useAppInitialize = () => {
  return useMutation({
    mutationKey: ["app-initialize"],
    mutationFn: async (payload: any) =>
      await makeRequest<AppInitializeProps>(
        "GET",
        `/users/initialize/${payload.userId}`,
      ),
  });
};
