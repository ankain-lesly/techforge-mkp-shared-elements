import {
  makeRequest,
  makeUploadRequest,
} from "@/@package/shared/lib/api/utils/api-fetch";
import { useMutation } from "@tanstack/react-query";

// Delete File
export const useDeleteFile = () => {
  return useMutation({
    mutationFn: async (id: string) =>
      await makeRequest<{ success: boolean }>("DELETE", `/files/${id}`),
  });
};

export interface UploadedProductImage {
  id: string;
  path: string;
  name?: string;
  mimeType?: string;
}

// Upload single file via generic POST /files/upload (returns { id, path } for product imageIds)
export const useUploadFile = () => {
  return useMutation({
    mutationFn: async ({
      formData,
      onUploadProgress,
    }: {
      formData: FormData;
      onUploadProgress?: (percent: number) => void;
    }) => {
      const res = await makeUploadRequest<UploadedProductImage>(
        "POST",
        "/files/upload",
        formData,
        onUploadProgress
          ? (e) => {
              if (!e.loaded) return;
              // Ensure percent does not exceed 100 due to possible extra loaded bytes from network anomalies
              const percent = e.total ? Math.min(100, Math.round((e.loaded / e.total) * 100)) : 0;
              onUploadProgress(percent);
            }
          : undefined,
      );
      return res;
    },
  });
};
