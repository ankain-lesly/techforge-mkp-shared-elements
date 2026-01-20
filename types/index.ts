export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T = any> extends ApiResponse<T[]> {
  pagination: {
    data: T[];
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
  };
}

// >>///////////////////////////////
export type API_REQUEST_METHOD = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface LocationCoords {
  latitude: number | string;
  longitude: number | string;
  latitudeDelta?: number | null;
  longitudeDelta?: number | null;
  // System
  accuracy?: number | null;
  altitude?: number | null;
  altitudeAccuracy?: number | null;
  heading?: number | null;
  speed?: number | null;
}

export type OFFLINE_DELETE_STATUS = "removed_deleted_soft-delete";

// ////////////////////
// WEB SOCKETS IMPL
// ////////////////////
