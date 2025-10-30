import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useAppSelector } from '../../slices/hooks';
import { consumerEndpoints } from '../api';
import { formatErrorMessage, type ErrorResponse } from '../../utils/formateErrorMessage';

// Types
export interface ConsumerDoc {
  id: string;
  feeder_id: string;
  name: string;
  father_name: string;
  address: string;
  consumer_number: string;
  is_solar_panel_installed: boolean;
  solar_capacity_kw: number | null;
  number_of_inverters: number | null;
  inverter_details: { name: string; ac_capacity: number; dc_capacity: number; efficiency: number; inverter_id?: string }[] | null;
  installation_date: string | null;
  plant_degradation_rate: number | null;
  other_losses: number | null;
  latitude: number;
  longitude: number;
  created_by: string;
  created_at: string;
  updated_by?: string;
  updated_at?: string;
}

export interface ConsumerListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, any>;
}

export interface ConsumerListResponse {
  success: boolean;
  code: number;
  data: {
    data: ConsumerDoc[];
    pagination: {
      totalCount: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
  message?: string;
}

export interface ConsumerCreateInput {
  feederId: string;
  name: string;
  fatherName: string;
  address: string;
  consumerNumber: string;
  isSolarPanelInstalled: boolean;
  solarCapacityKw: number | null;
  numberOfInverters: number | null;
  inverterDetails: { name: string; acCapacity: number; dcCapacity: number; efficiency: number }[] | null;
  installationDate: string | null;
  plantDegradationRate: number | null;
  otherLosses: number | null;
  latitude: number;
  longitude: number;
}

export interface ConsumerCreateResponse {
  success: boolean;
  code: number;
  data: ConsumerDoc;
  message?: string;
}

export interface ConsumerDetailResponse {
  success: boolean;
  code: number;
  data: {
    id: string;
    feederId: string;
    name: string;
    fatherName: string;
    address: string;
    consumerNumber: string;
    isSolarPanelInstalled: boolean;
    solarCapacityKw: string | null;
    numberOfInverters: number | null;
    inverterDetails: { name: string; efficiency: number; acCapacity: number; dcCapacity: number; inverterId: string }[] | null;
    installationDate: string | null;
    plantDegradationRate: string | null;
    otherLosses: string | null;
    latitude: string;
    longitude: string;
    createdBy: { id: string; value: string } | null;
    updatedBy: { id: string; value: string } | null;
    createdAt: string;
    updatedAt: string | null;
  };
  message?: string;
}

export interface ConsumerUpdateInput extends Partial<ConsumerCreateInput> {
  id: string;
}

export interface ConsumerDeleteInput {
  ids: string[];
}

export interface ConsumerDeleteResponse {
  success: boolean;
  code: number;
  message?: string;
}

export interface ConsumerNamesDoc {
  id: string;
  name: string;
}

export interface ConsumerNamesResponse {
  success: boolean;
  code: number;
  data: ConsumerNamesDoc[];
  message?: string;
}

export interface ConsumerInvertersDoc {
  id: string;
  name: string;
}

export interface ConsumerInvertersResponse {
  success: boolean;
  code: number;
  data: ConsumerInvertersDoc[];
  message?: string;
}



// List Consumers
export const useGetConsumerListQuery = (params: ConsumerListParams) => {
  const { token } = useAppSelector(state => state.auth);
  return useQuery<ConsumerListResponse, Error>({
    queryKey: ['consumer-list', params],
    queryFn: async () => {
      const response = await axios.get(consumerEndpoints.CONSUMER_LIST_API, {
        params,
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to fetch consumers');
      }
      return response.data;
    },
  });
};

// Create Consumer
export const useCreateConsumerMutation = () => {
  const queryClient = useQueryClient();
  const { token } = useAppSelector(state => state.auth);
  return useMutation<ConsumerCreateResponse, Error, ConsumerCreateInput>({
    mutationFn: async (data) => {
      const response = await axios.post(consumerEndpoints.CONSUMER_CREATE_API, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to create consumer');
      }
      return response.data;
    },
    onSuccess: () => {
      toast.success('Consumer created successfully!');
      queryClient.invalidateQueries({ queryKey: ['consumer-list'] });
    },
    onError: (error: any) => {
      let errorMessage = 'Something went wrong!';
      if (error.response?.data) {
        errorMessage = formatErrorMessage(error.response.data as ErrorResponse);
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    },
  });
};

// Update Consumer
export const useUpdateConsumerMutation = () => {
  const queryClient = useQueryClient();
  const { token } = useAppSelector(state => state.auth);
  return useMutation<ConsumerCreateResponse, Error, ConsumerUpdateInput>({
    mutationFn: async (updateData: ConsumerUpdateInput) => {
      const { id, ...data } = updateData;
      const response = await axios.put(consumerEndpoints.CONSUMER_UPDATE_API(id), data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to update consumer');
      }
      return response.data;
    },
    onSuccess: () => {
      toast.success('Consumer updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['consumer-list'] });
    },
    onError: (error: any) => {
      let errorMessage = 'Something went wrong!';
      if (error.response?.data) {
        errorMessage = formatErrorMessage(error.response.data as ErrorResponse);
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    },
  });
};

// Delete Consumers
export const useDeleteConsumerMutation = () => {
  const queryClient = useQueryClient();
  const { token } = useAppSelector(state => state.auth);
  return useMutation<ConsumerDeleteResponse, Error, ConsumerDeleteInput>({
    mutationFn: async (data) => {
      const response = await axios.put(consumerEndpoints.CONSUMER_DELETE_API, {
        consumerIds: data.ids
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to delete consumer(s)');
      }
      return response.data;
    },
    onSuccess: () => {
      toast.success('Consumer(s) deleted successfully!');
      queryClient.invalidateQueries({ queryKey: ['consumer-list'] });
    },
    onError: (error: any) => {
      let errorMessage = 'Something went wrong!';
      if (error.response?.data) {
        errorMessage = formatErrorMessage(error.response.data as ErrorResponse);
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    },
  });
};

// Get Consumer Detail
export const useGetConsumerDetailQuery = (params: { id: string; token: string }) => {
  return useQuery<ConsumerDetailResponse, Error>({
    queryKey: ['consumer-detail', params.id],
    queryFn: async () => {
      const response = await axios.get(consumerEndpoints.CONSUMER_DETAIL_API(params.id), {
        headers: { Authorization: `Bearer ${params.token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to fetch consumer detail');
      }
      return response.data;
    },
    enabled: !!params.id && !!params.token,
  });
};


// Get Consumer Names
export const useGetConsumerNamesMutation = () => {
  const { token } = useAppSelector(state => state.auth);
  return useMutation<ConsumerNamesResponse, Error, string>({
    mutationFn: async (id) => {
      const response = await axios.get(consumerEndpoints.CONSUMER_NAMES_API(String(id)), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to fetch consumer names");
      }
      return response.data.data.data;
    },
  });
};


// Get Consumer Inverters
export const useGetConsumerInvertersMutation = () => {
  const { token } = useAppSelector(state => state.auth);
  return useMutation<ConsumerInvertersResponse, Error, string>({
    mutationFn: async (id) => {
      const response = await axios.get(consumerEndpoints.CONSUMER_INVERTERS_API(String(id)), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to fetch consumer inverters");
      }
      return response.data.data;
    },
  });
};