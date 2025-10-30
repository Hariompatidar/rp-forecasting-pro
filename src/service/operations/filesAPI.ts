import axios from "axios";
import { useMutation, useQuery } from "@tanstack/react-query";
import { filesEndpoints } from "../api";
import toast from "react-hot-toast";
import { useAppSelector } from "../../slices/hooks";
import { formatErrorMessage, type ErrorResponse } from "../../utils/formateErrorMessage";

export interface FileRow {
  id: string;
  fileName: string; // Changed from file_name
  filePath: string; // Changed from file_path
  fileType: string; // Changed from file_type
  fileCategory: string; // Changed from file_category
  fileSize: number; // Changed from file_size
  status: string;
  error: Record<string, any> | any[] | null;
  validationErrors: string | any[] | null; // Changed from validation_errors
  totalRows: number | null; // Changed from total_rows
  processedRows: number | null; // Changed from processed_rows
  failedRows: number | null; // Changed from failed_rows
  uploadedBy: string; // Changed from uploaded_by
  processingStartTime: string | null; // Changed from processing_start_time
  processingEndTime: string | null; // Changed from processing_end_time
  metadata: any | null;
  createdAt: string; // Changed from created_at
  updatedAt: string; // Changed from updated_at
}

export const usePresignedUrlMutation = () => {
  const { token } = useAppSelector((state) => state.auth);
  return useMutation({
    mutationFn: async (params: {
      fileName: string;
      fileType: string;
      fileCategory: string;
      fileSize: number;
    }) => {
      const res = await axios.post(
        filesEndpoints.FILES_PRESIGNED_URL_API,
        params,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.data?.data?.url || !res.data?.data?.key)
        throw new Error("Failed to get presigned URL");
      return res.data.data;
    },
    onError: (error: any) => {
      let errorMessage = "Failed to get presigned URL";
      if (error.response?.data) {
        errorMessage = formatErrorMessage(error.response.data as ErrorResponse);
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    },
  });
};

export const useRegisterFileMutation = () => {
  const { token } = useAppSelector((state) => state.auth);
  return useMutation({
    mutationFn: async (fileMeta: any) => {
      const res = await axios.post(
        filesEndpoints.FILES_REGISTER_API,
        fileMeta,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.data?.success) throw new Error("Failed to register file");
      return res.data;
    },
    onError: (error: any) => {
      let errorMessage = "Failed to register file";
      if (error.response?.data) {
        errorMessage = formatErrorMessage(error.response.data as ErrorResponse);
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    },
  });
};


export const useGetUploadedFilesStatusMutation = (entity: string) => {
  const { token } = useAppSelector((state) => state.auth);
  return useMutation({
    mutationFn: async () => {
      const res = await axios.get(
        `${filesEndpoints.FILES_STATUS_API}?entity=${entity}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.data?.success) throw new Error("Failed to get files status");
      // Handle the nested data structure: { success: true, data: { data: [...] } }
      return res.data;
    },
    onError: (error: any) => {
      let errorMessage = "Failed to get files status";
      if (error.response?.data) {
        errorMessage = formatErrorMessage(error.response.data as ErrorResponse);
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    },
  });
};

export const useGetFileDetailsQuery = (id: string, options: any = {}) => {
  const { token } = useAppSelector((state) => state.auth);
  return useQuery({
    queryKey: ['file-details', id],
    queryFn: async () => {
      const res = await axios.get(filesEndpoints.FILES_DETAIL_API(id), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.data?.success) throw new Error("Failed to get file details");
      // Return the data directly since the API response structure is { success: true, data: { ... } }
      return res.data.data;
    },
    enabled: !!id,
    ...options,
  });
};

export const useUpdateFileStatusMutation = () => {
  const { token } = useAppSelector((state) => state.auth);
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await axios.put(
        filesEndpoints.FILES_UPDATE_STATUS_API(id),
        { status },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.data?.success) throw new Error("Failed to update file status");
      return res.data;
    },
    onError: (error: any) => {
      let errorMessage = "Failed to update file status";
      if (error.response?.data) {
        errorMessage = formatErrorMessage(error.response.data as ErrorResponse);
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    },
  });
};

export const useDeleteFileMutation = () => {
  const { token } = useAppSelector((state) => state.auth);
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await axios.delete(filesEndpoints.FILES_DELETE_API(id), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.data?.success) throw new Error("Failed to delete file");
      return res.data.data;
    },
    onError: (error: any) => {
      let errorMessage = "Failed to delete file";
      if (error.response?.data) {
        errorMessage = formatErrorMessage(error.response.data as ErrorResponse);
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    },
  });
};