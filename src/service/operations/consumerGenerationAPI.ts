import axios from 'axios';
import { useQuery, useMutation } from '@tanstack/react-query';
import { consumerDataEndpoints } from '../api';
import { useAppSelector } from '../../slices/hooks';
import { formatErrorMessage, type ErrorResponse } from '../../utils/formateErrorMessage';

export interface ConsumerGenerationParams {
  consumerId: string;
  inverterIds: string[];
  fields: string[];
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
}

export const fetchConsumerGeneration = async (params: ConsumerGenerationParams, token: string): Promise<any[]> => {
  try {
    const queryParams = new URLSearchParams();
    
    if (params.consumerId) queryParams.append('consumer_id', params.consumerId);
    if (params.inverterIds && params.inverterIds.length > 0) {
      params.inverterIds.forEach(id => queryParams.append('inverter_id', id));
    }
    if (params.fields && params.fields.length > 0) {
      queryParams.append('fields', params.fields.join(','));
    }
    if (params.startDate) queryParams.append('start', params.startDate);
    if (params.endDate) queryParams.append('end', params.endDate);
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());

    const url = `${consumerDataEndpoints.CONSUMER_GENERATION_API}?${queryParams.toString()}`;
    
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to fetch consumer generation data');
    }

    return response.data.data.data;
  } catch (error: any) {
    if (error.response?.data) {
      throw new Error(formatErrorMessage(error.response.data as ErrorResponse));
    }
    throw error;
  }
};

export const useConsumerGenerationQuery = (params: ConsumerGenerationParams | null, options: any = {}) => {
  const { token } = useAppSelector(state => state.auth);
  return useQuery({
    queryKey: ['consumer-generation', params],
    queryFn: () => params && token ? fetchConsumerGeneration(params, token) : Promise.resolve([]),
    enabled: !!params && !!token,
    ...options,
  });
};

export const useConsumerGenerationTemplateMutation = () => {
  const { token } = useAppSelector(state => state.auth);
  return useMutation({
    mutationFn: async (params?: {
      startDate?: string;
      endDate?: string;
      inverters?: string[];
      withWeather?: boolean;
      consumerId: string;
    }) => {
      const queryParams = new URLSearchParams();
      
      if (params?.consumerId) queryParams.append('consumerId', params.consumerId);
      if (params?.startDate) queryParams.append('startDate', params.startDate);
      if (params?.endDate) queryParams.append('endDate', params.endDate);
      if (params?.inverters && params.inverters.length > 0) {
        params.inverters.forEach(id => queryParams.append('inverters', id));
      }
      if (params?.withWeather !== undefined) {
        queryParams.append('withWeather', params.withWeather.toString());
      }

      const url = `${consumerDataEndpoints.CONSUMER_GENERATION_TEMPLATE_API}?${queryParams.toString()}`;
      
      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: 'blob',
      });
      
      // Create a download link
      const url2 = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url2;
      link.setAttribute('download', 'consumer_generation_template.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url2);
      
      return response.data;
    },
  });
}; 