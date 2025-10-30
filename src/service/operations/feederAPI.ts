import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { feederEndpoints } from "../api";
import { formatErrorMessage, type ErrorResponse } from "../../utils/formateErrorMessage";
import { useAppSelector } from '../../slices/hooks';

// Types
export interface FeederDoc {
  id: string;
  name: string;
  numberOfConsumers: number;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  created_by: string;
  created_at: string;
  updated_by?: string;
  updated_at?: string;
}

export interface FeederListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, any>;
}

export interface FeederListResponse {
  success: boolean;
  code: number;
  data: {
    data: FeederDoc[];
    pagination: {
      totalCount: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
  message?: string;
}

export interface FeederCreateInput {
  name: string;
  numberOfConsumers: number;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
}

export interface FeederCreateResponse {
  success: boolean;
  code: number;
  data: FeederDoc;
  message?: string;
}

export interface FeederUpdateInput extends Partial<FeederCreateInput> {
  id: string;
}

export interface FeederDeleteInput {
  ids: string[];
}

export interface FeederDeleteResponse {
  success: boolean;
  code: number;
  message?: string;
}

export interface FeederNamesDoc {
  id: string;
  name: string;
}

export interface FeederNamesResponse {
  success: boolean;
  code: number;
  data: FeederNamesDoc[];
  message?: string;
}

// List Feeders
export const useGetFeederListQuery = (params: FeederListParams) => {
  const { token } = useAppSelector(state => state.auth);
  return useQuery<FeederListResponse, Error>({
    queryKey: ["feeder-list", params],
    queryFn: async () => {
      const response = await axios.get(feederEndpoints.FEEDER_LIST_API, {
        params,
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to fetch feeders");
      }
      return response.data;
    },
  });
};

// Create Feeder
export const useCreateFeederMutation = () => {
  const queryClient = useQueryClient();
  const { token } = useAppSelector(state => state.auth);
  return useMutation<FeederCreateResponse, Error, FeederCreateInput>({
    mutationFn: async (data) => {
      const response = await axios.post(feederEndpoints.FEEDER_CREATE_API, data, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log(response.data);
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to create feeder");
      }
      return response.data;
    },
    onSuccess: () => {
      toast.success("Feeder created successfully!");
      queryClient.invalidateQueries({ queryKey: ["feeder-list"] });
    },
    onError: (error: any) => {
      console.log(error);
      let errorMessage = "Something went wrong!";
      if (error.response?.data?.message) {
        // Use the specific error message from the API response
        errorMessage = error.response.data.message;
      } else if (error.response?.data) {
        errorMessage = formatErrorMessage(error.response.data as ErrorResponse);
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    },
  });
};

// Update Feeder
export const useUpdateFeederMutation = () => {
  const queryClient = useQueryClient();
  const { token } = useAppSelector(state => state.auth);
  return useMutation<FeederCreateResponse, Error, FeederUpdateInput>({
    mutationFn: async (data) => {
      const response = await axios.put(feederEndpoints.FEEDER_UPDATE_API, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to update feeder");
      }
      return response.data;
    },
    onSuccess: () => {
      toast.success("Feeder updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["feeder-list"] });
    },
    onError: (error: any) => {
      let errorMessage = "Something went wrong!";
      if (error.response?.data?.message) {
        // Use the specific error message from the API response
        errorMessage = error.response.data.message;
      } else if (error.response?.data) {
        errorMessage = formatErrorMessage(error.response.data as ErrorResponse);
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    },
  });
};

// Delete Feeders
export const useDeleteFeederMutation = () => {
  const queryClient = useQueryClient();
  const { token } = useAppSelector(state => state.auth);
  return useMutation<FeederDeleteResponse, Error, FeederDeleteInput>({
    mutationFn: async (data) => {
      const response = await axios.put(feederEndpoints.FEEDER_DELETE_API, {
        feederIds: data.ids,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to delete feeder(s)");
      }
      return response.data;
    },
    onSuccess: () => {
      toast.success("Feeder(s) deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ["feeder-list"] });
    },
    onError: (error: any) => {
      let errorMessage = "Something went wrong!";
      if (error.response?.data?.message) {
        // Use the specific error message from the API response
        errorMessage = error.response.data.message;
      } else if (error.response?.data) {
        errorMessage = formatErrorMessage(error.response.data as ErrorResponse);
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    },
  });
};

// Get Feeder Detail
export const useGetFeederDetailQuery = (id: string) => {
  const { token } = useAppSelector(state => state.auth);
  return useQuery<FeederCreateResponse, Error>({
    queryKey: ["feeder-detail", id],
    queryFn: async () => {
      const response = await axios.get(feederEndpoints.FEEDER_DETAIL_API(id), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to fetch feeder detail");
      }
      return response.data;
    },
    enabled: !!id,
  });
};


// Get Feeder Names
export const useGetFeederNamesMutation = () => {
  const { token } = useAppSelector(state => state.auth);
  return useMutation<FeederNamesResponse, Error>({
    mutationFn: async () => {
      const response = await axios.get(feederEndpoints.FEEDER_NAMES_API, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to fetch feeder names");
      }
      return response.data.data;
    },
  });
};