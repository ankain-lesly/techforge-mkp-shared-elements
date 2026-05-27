import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { CartItem, User, Vendor } from "@/@package/shared/types/schema";
import { useAuth } from "@/stores/auth-store";
import { useMutation, useQuery } from "@tanstack/react-query";

// // Get shop by name
// export const useGetUsers = (filterQry?: string) => {
//   return useQuery({
//     queryKey: ["users"],
//     queryFn: async () => {
//       return await makeRequest<User[]>(
//         "GET",
//         `/users${filterQry ? `?${filterQry}` : ""}`
//       );
//     },
//   });
// };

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
      if (data) updateUser(data);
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

// Update user profile photo
export const useUpdateUserProfilePhoto = () => {
  const config = {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  };
  return useMutation({
    mutationFn: async (data: any) => {
      return await makeRequest("POST", `/users/profile-photo`, data, config);
    },
  });
};

type UserProfileInput = Partial<User>; // {}
// Update user profile
export const useUpdateUserProfile = () => {
  const { updateUser } = useAuth();
  return useMutation({
    mutationFn: async (data: UserProfileInput) => {
      return await makeRequest<User>("PUT", `/users/profile`, data);
    },
    onSuccess: (response) => {
      updateUser(response);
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
