export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  error?: string;
  message?: string;
  statusCode?: number;
  // [key: string]: any;
}
export interface PaginatedResponse<T> extends ApiResponse<T> {
  meta: {
    total: number;
    page: number;
    pages: number;
    limit: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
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
