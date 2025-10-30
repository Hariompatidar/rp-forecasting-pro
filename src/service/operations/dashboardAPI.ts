import { useQuery } from '@tanstack/react-query';
import { dashboardEndpoints } from '../api';
import { formatErrorMessage, type ErrorResponse } from '../../utils/formateErrorMessage';

// Query parameters interface
export interface DashboardQueryParams {
  entity_type?: 'feeder' | 'consumer' | 'inverter';
  entity_id?: string;
  interval?: '15min' | '1hour' | '1day';
  start_date?: string;
  end_date?: string;
  feeder_id?: string;
  consumer_id?: string;
  inverter_id?: string;
  date_range?: string;
  unit?: 'energy' | 'power';
}

// Dashboard Summary Data
export interface DashboardSummaryData {
  total_7_days_generation: number;
  total_feeders: number;
  total_consumers: number;
  total_inverters: number;
  next_7_days_forecast: {
    date: string;
    energy: number;
  }[];
  top_feeders: {
    entity_id: string;
    entity_name: string;
    energy: number;
  }[];
  top_consumers: {
    entity_id: string;
    entity_name: string;
    energy: number;
  }[];
  alerts: {
    type: 'success' | 'warning' | 'error';
    message: string;
    count: number;
  }[];
}

export interface DashboardSummaryResponse {
  success: boolean;
  code: number;
  data: {
    data: DashboardSummaryData;
    message: string;
  };
}

// Dashboard Detailed Data
export interface DetailedDashboardData {
  entity_info: {
    id: string;
    name: string;
    type: 'feeder' | 'consumer' | 'inverter';
  };
  stats: {
    total_days_energy: number; // forecasted
    total_days_actual_energy: number; // actual
    average_daily_energy: number; // forecasted
    actual_average_daily_energy: number; // actual
    best_day: {
      date: string;
      energy: number;
    }; // forecasted
    actual_best_day: {
      date: string;
      energy: number;
    }; // actual
    lowest_day: {
      date: string;
      energy: number;
    }; // forecasted
    actual_lowest_day: {
      date: string;
      energy: number;
    }; // actual
  };
  interval_data: {
    timestamp: string;
    energy: number; // forecasted
    actual_energy: number; // actual
  }[];
}

export interface DetailedDashboardResponse {
  success: boolean;
  code: number;
  data: {
    data: DetailedDashboardData;
    message: string;
  };
}

// Dashboard Analytics Data
export interface DashboardAnalyticsData {
  last_week_trend: {
    date: string;
    energy: number;
  }[];
  current_week_trend: {
    date: string;
    energy: number;
  }[];
  all_consumers: {
    entity_id: string;
    entity_name: string;
    energy: number;
  }[];
  all_feeders: {
    entity_id: string;
    entity_name: string;
    energy: number;
  }[];
  capacity_by_feeders: {
    feeder_id: string;
    feeder_name: string;
    capacity: number;
  }[];
  capacity_by_consumers: {
    consumer_id: string;
    consumer_name: string;
    capacity: number;
  }[];
}

export interface DashboardAnalyticsResponse {
  success: boolean;
  code: number;
  data: {
    data: DashboardAnalyticsData;
    message: string;
  };
}

// API Functions
const fetchDashboardSummary = async (): Promise<DashboardSummaryResponse> => {
  const response = await fetch(dashboardEndpoints.DASHBOARD_SUMMARY_API, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    if (errorData) {
      throw new Error(formatErrorMessage(errorData as ErrorResponse));
    }
    throw new Error('Failed to fetch dashboard summary');
  }

  return response.json();
};

const fetchDashboardDetailed = async (params: DashboardQueryParams): Promise<DetailedDashboardResponse> => {
  const queryParams = new URLSearchParams();
  
  if (params.entity_type) queryParams.append('entity_type', params.entity_type);
  if (params.entity_id) queryParams.append('entity_id', params.entity_id);
  if (params.interval) queryParams.append('interval', params.interval);
  if (params.start_date) queryParams.append('start_date', params.start_date);
  if (params.end_date) queryParams.append('end_date', params.end_date);
  if(params.unit) queryParams.append('unit', params.unit);

  const response = await fetch(`${dashboardEndpoints.DASHBOARD_DETAILED_API}?${queryParams}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    if (errorData) {
      throw new Error(formatErrorMessage(errorData as ErrorResponse));
    }
    throw new Error('Failed to fetch detailed dashboard data');
  }

  return response.json();
};

const fetchDashboardAnalytics = async (params?: DashboardQueryParams): Promise<DashboardAnalyticsResponse> => {
  const queryParams = new URLSearchParams();
  
  if (params?.feeder_id) queryParams.append('feeder_id', params.feeder_id);
  if (params?.consumer_id) queryParams.append('consumer_id', params.consumer_id);
  if (params?.inverter_id) queryParams.append('inverter_id', params.inverter_id);
  if (params?.date_range) queryParams.append('date_range', params.date_range);

  const response = await fetch(`${dashboardEndpoints.DASHBOARD_ANALYTICS_API}?${queryParams}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    if (errorData) {
      throw new Error(formatErrorMessage(errorData as ErrorResponse));
    }
    throw new Error('Failed to fetch dashboard analytics');
  }

  return response.json();
};

// React Query Hooks
export const useGetDashboardSummaryQuery = () => {
  return useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: fetchDashboardSummary,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useGetDashboardDetailedQuery = (
  params: DashboardQueryParams | undefined,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: ['dashboard-detailed', params],
    queryFn: () => fetchDashboardDetailed(params!),
    enabled: !!params && (options?.enabled !== false),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useGetDashboardAnalyticsQuery = (params?: DashboardQueryParams) => {
  return useQuery({
    queryKey: ['dashboard-analytics', params],
    queryFn: () => fetchDashboardAnalytics(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}; 