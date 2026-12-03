/**
 * Module: api-fetch
 * Role: Typed helpers over apiClient — auth is handled by axios interceptors only.
 * Do not set Authorization here (avoids duplicate/stale headers).
 */

import {
  API_REQUEST_METHOD,
  ApiResponse,
  PaginatedResponse,
} from "@/@package/shared/types";
import { AxiosRequestConfig, type AxiosResponse } from "axios";
import { apiClient } from "./axios-instance";

export const makeRequest = async <T>(
  method: API_REQUEST_METHOD,
  url: string,
  data?: unknown,
  config: AxiosRequestConfig = { headers: {} },
): Promise<T> => {
  const response: AxiosResponse<ApiResponse<T>> = await apiClient.request({
    method,
    url,
    data,
    ...config,
  });

  return response.data.data;
};

export const makePaginatedRequest = async <T>(
  url: string,
  data = {},
  config: AxiosRequestConfig = { headers: {} },
): Promise<PaginatedResponse<T>> => {
  const response: AxiosResponse<PaginatedResponse<T>> = await apiClient.request({
    method: "GET",
    url,
    params: data,
    ...config,
  });

  return response.data;
};

export const makeUploadRequest = async <T>(
  method: "POST" | "PUT",
  url: string,
  data: FormData,
  onUploadProgress?: (progressEvent: any) => void,
): Promise<T> => {
  const response: AxiosResponse<ApiResponse<T>> = await apiClient.request({
    method,
    url,
    data,
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress,
  });

  return response.data.data;
};
