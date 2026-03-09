import { apiClient } from "./axios-instance";
import { API_REQUEST_METHOD, ApiResponse, PaginatedResponse } from "@/@package/shared/types";
import { AxiosRequestConfig, type AxiosResponse } from "axios";
import { log } from "../../utils";

// CODE: token
export let fetchToken: string;

/**
 * Handle Set API Auth Token
 * @param token
 */
export function setAPIFetchToken(token: string | null) {
  // console.log("🔥🔥🔥🔥 FETCH TOKEN", token);
  if (token) fetchToken = token;
}

// Generic request function

export const makeRequest = async <T>(
  method: API_REQUEST_METHOD,
  url: string,
  data?: unknown,
  config: AxiosRequestConfig = { headers: {} }
): Promise<T> => {
  // Confiture API Bearer Token
  if (fetchToken) {
    config!.headers = {
      ...config.headers,
      Authorization: `Bearer ${fetchToken}`,
    };
  }

  // log("🍟🍟🍟🍟 FETCH TOKEN", fetchToken);

  const response: AxiosResponse<ApiResponse<T>> = await apiClient.request({
    method,
    url,
    data,
    ...config,
  });

  return response.data.data;
};
// Paginated request function

export const makePaginatedRequest = async <T>(
  url: string,
  data = {},
  config: AxiosRequestConfig = { headers: {} }
): Promise<PaginatedResponse<T>> => {
  if (fetchToken) {
    config!.headers = {
      ...config.headers,
      Authorization: `Bearer ${fetchToken}`,
    };
  }

  // log("🍟🍟🍟🍟 FETCH TOKEN", fetchToken);

  const response: AxiosResponse<PaginatedResponse<T>> = await apiClient.request(
    {
      method: "GET",
      url,
      params: data,
      ...config,
    }
  );

  return response.data;
};

// Upload request function
export const makeUploadRequest = async <T>(
  method: "POST" | "PUT",
  url: string,
  data: FormData,
  onUploadProgress?: (progressEvent: any) => void
): Promise<T> => {
  const response: AxiosResponse<ApiResponse<T>> = await apiClient.request({
    method,
    url,
    data,
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${fetchToken}`,
    },
    onUploadProgress,
  });
  return response.data.data;
};

// https://techforge-mkp-backend.vercel.app/api/v1/files/upload
// https://techforge-mkp-backend.vercel.app/api/v1/healthz