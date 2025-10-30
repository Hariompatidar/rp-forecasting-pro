// Use internet-accessible URLs for external users
// When running in browser, use external URLs; when in cluster, use service name
export const BASE_URL = process.env.REACT_APP_API_BASE_URL || "https://f76c8e4a64bf.ngrok-free.app";

export const userEndpoints = {
	LOGIN_API: `${BASE_URL}/api/v1/login`,
	PROFILE_API: `${BASE_URL}/api/v1/me`,
	FORGOT_PASSWORD_API: `${BASE_URL}/api/v1/password/forgot`,
	VERIFY_FORGOT_PASSWORD_REQUEST_API: `${BASE_URL}/api/v1/password/verify-reset-url`,
	RESET_PASSWORD_API: `${BASE_URL}/api/v1/password/reset`,
	LOGOUT_API:`${BASE_URL}/api/v1/logout`,
};

export const feederEndpoints = {
  FEEDER_LIST_API: `${BASE_URL}/api/v1/feeder`,
  FEEDER_CREATE_API: `${BASE_URL}/api/v1/feeder`,
  FEEDER_UPDATE_API: `${BASE_URL}/api/v1/feeder`, 
  FEEDER_DELETE_API: `${BASE_URL}/api/v1/feeder/remove`, 
  FEEDER_DETAIL_API: (id: string) => `${BASE_URL}/api/v1/feeder/${id}`,
  FEEDER_NAMES_API: `${BASE_URL}/api/v1/names/feeders`
};

export const filesEndpoints = {
  FILES_PRESIGNED_URL_API: `${BASE_URL}/api/v1/files/presigned-url`,
  FILES_REGISTER_API: `${BASE_URL}/api/v1/files`,
  FILES_STATUS_API: `${BASE_URL}/api/v1/files/status`,
  FILES_DETAIL_API: (id: string) => `${BASE_URL}/api/v1/files/${id}`,
  FILES_UPDATE_STATUS_API: (id: string) => `${BASE_URL}/api/v1/files/${id}`,
  FILES_DELETE_API: (id: string) => `${BASE_URL}/api/v1/files/${id}`,
};

export const consumerEndpoints = {
  CONSUMER_LIST_API: `${BASE_URL}/api/v1/consumer`,
  CONSUMER_CREATE_API: `${BASE_URL}/api/v1/consumer`,
  CONSUMER_UPDATE_API: (id: string) => `${BASE_URL}/api/v1/consumer/${id}`,
  CONSUMER_DELETE_API: `${BASE_URL}/api/v1/consumer/remove`, 
  CONSUMER_DETAIL_API: (id: string) => `${BASE_URL}/api/v1/consumer/${id}`,
  CONSUMER_TEMPLATE_API: `${BASE_URL}/api/v1/template/consumer`,
  CONSUMER_NAMES_API: (id: string) => `${BASE_URL}/api/v1/names/consumers/${id}`,
  CONSUMER_INVERTERS_API: (id: string) => `${BASE_URL}/api/v1/inverters/consumers/${id}`
};

export const consumerDataEndpoints = {
  CONSUMER_GENERATION_API: `${BASE_URL}/api/v1/consumer-generation`,
  CONSUMER_GENERATION_TEMPLATE_API: `${BASE_URL}/api/v1/template/consumer-generation`
}

export const dashboardEndpoints = {
  FEEDER_FORECASTED_GENERATION_API: `${BASE_URL}/api/v1/dashboard/feeder-forecasted-generation`,
  CONSUMER_FORECASTED_GENERATION_API: `${BASE_URL}/api/v1/dashboard/consumer-forecasted-generation`,
  FEEDER_INTERVAL_GENERATION_API: `${BASE_URL}/api/v1/dashboard/feeder-interval-generation`,
  CONSUMER_INTERVAL_GENERATION_API: `${BASE_URL}/api/v1/dashboard/consumer-interval-generation`,
  INVERTER_INTERVAL_GENERATION_API: `${BASE_URL}/api/v1/dashboard/inverter-interval-generation`,
  DASHBOARD_SUMMARY_API: `${BASE_URL}/api/v1/dashboard/summary`,
  DASHBOARD_ANALYTICS_API: `${BASE_URL}/api/v1/dashboard/analytics`,
  DASHBOARD_DETAILED_API: `${BASE_URL}/api/v1/dashboard/detailed`,
}

export const metadataEndpoints = {
  STATES_API: `${BASE_URL}/api/v1/metadata/states`,
  CITIES_API: (stateName: string) => `${BASE_URL}/api/v1/metadata/cities/${encodeURIComponent(stateName)}`,
}