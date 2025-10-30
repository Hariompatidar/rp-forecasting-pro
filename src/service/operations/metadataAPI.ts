import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { formatErrorMessage, type ErrorResponse } from "../../utils/formateErrorMessage";
import { useAppSelector } from '../../slices/hooks';
import { metadataEndpoints } from "../api";

// Types
export interface State {
  id: string;
  stateName: string;
}

export interface City {
  id: string;
  cityName: string;
}

export interface StatesResponse {
  success: boolean;
  code: number;
  data: State[];
  message?: string;
}

export interface CitiesResponse {
  success: boolean;
  code: number;
  data: City[];
  message?: string;
}




// Get All States
export const useGetStatesQuery = (enabled: boolean = true) => {
  const { token } = useAppSelector(state => state.auth);
  return useQuery<StatesResponse, Error>({
    queryKey: ["states"],
    queryFn: async () => {
      const response = await axios.get(metadataEndpoints.STATES_API, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to fetch states");
      }
      return response.data;
    },
    enabled: !!token && enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (replaces cacheTime)
  });
};

// Get Cities by State
export const useGetCitiesByStateQuery = (stateName: string | null) => {
  const { token } = useAppSelector(state => state.auth);
  return useQuery<CitiesResponse, Error>({
    queryKey: ["cities", stateName],
    queryFn: async () => {
      if (!stateName) {
        throw new Error("State name is required");
      }
      const response = await axios.get(metadataEndpoints.CITIES_API(stateName), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to fetch cities");
      }
      return response.data;
    },
    enabled: !!token && !!stateName,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (replaces cacheTime)
  });
};

// Mutation for getting cities (alternative approach)
export const useGetCitiesByStateMutation = () => {
  const { token } = useAppSelector(state => state.auth);
  const queryClient = useQueryClient();

  return useMutation<CitiesResponse, Error, string>({
    mutationFn: async (stateId: string) => {
      const response = await axios.get(metadataEndpoints.CITIES_API(stateId), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to fetch cities");
      }
      return response.data;
    },
    onSuccess: (data, stateId) => {
      // Update the cache
      queryClient.setQueryData(["cities", stateId], data);
    },
    onError: (error: any) => {
      let errorMessage = "Something went wrong!";
      if (error.response?.data) {
        errorMessage = formatErrorMessage(error.response.data as ErrorResponse);
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    },
  });
};
