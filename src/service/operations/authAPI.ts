import axios from "axios";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { userEndpoints } from "../api";
import { formatErrorMessage } from "../../utils/formateErrorMessage";
import { useAppDispatch } from "../../slices/hooks";
import { clearAuth, setAuth } from "../../slices/authSlice";
import { useNavigate } from "react-router-dom";
import type { User } from "../../slices/authSlice";

interface LoginData {
	email: string;
	password: string;
}

interface ForgotPasswordData {
	email: string;
}

interface LoginResponse {
	success: boolean;
	code: number;
	data: {
		token: string;
		data: User;
		permissions?: string[] | null;
		message: string;
	};
}

interface ForgotPasswordResponse {
	success: boolean;
	code: number;
	message: string;
	data?: any;
}

interface ErrorParameter {
	name: string;
	location: string;
	value: string;
	message: string;
}

interface ErrorResponse {
	success: false;
	code: number;
	message: string;
	details?: {
		parameters?: ErrorParameter[];
	};
}

interface ProfileResponse {
	success: boolean;
	code: number;
	data: {
		data: User;
		permissions?: string[];
		message: string;
	};
}

interface VerifyResetPasswordResponse {
	success: boolean;
	code: number;
	data?: {
		message: string;
	};
	message?: string;
}

interface ResetPasswordData {
	token: string;
	password: string;
}

interface ResetPasswordResponse {
	success: boolean;
	code: number;
	data?: {
		message: string;
	};
	message?: string;
}

export const useLoginMutation = () => {
	const dispatch = useAppDispatch();
	return useMutation({
		mutationFn: async (data: LoginData) => {
			const response = await axios.post<LoginResponse>(
				userEndpoints.LOGIN_API,
				data,
				{ withCredentials: true }
			);
			if (!response.data.success) {
				throw new Error(response.data.data.message || "Login failed");
			}
			return response.data;
		},
		onSuccess: (data) => {
			toast.success(data.data.message || "Logged in successfully!");
			dispatch(
				setAuth({
					token: data.data.token,
					user: data.data.data,
					// permissions: data.data.permissions || ["view_home_tab", "view_dashboard_tab", "view_discom_tab", "view_circle_tab", "view_division_tab", "view_subdivision_tab", "view_feeder_tab", "view_consumer_tab", "view_consumer_data_tab", "view_forecast_tab", "view_weather_tab", "view_users_tab", "view_notifications_tab", "view_settings_tab"],
					// permissions: data.data.permissions || ["view_home_tab", "view_dashboard_tab", "view_feeder_tab", "view_consumer_tab", "view_consumer_data_tab", "view_forecast_tab", "view_weather_tab", "view_notifications_tab", "view_settings_tab"],
					permissions: data.data.permissions || [],
				}),
			);
		},
		onError: (error: any) => {
			let errorMessage = "Something went wrong!";

			if (error.response?.data) {
				errorMessage = formatErrorMessage(
					error.response.data as ErrorResponse,
				);
			} else if (error.message) {
				errorMessage = error.message;
			}

			toast.error(errorMessage);
		},
	});
};

export const useGetProfileMutation = () => {
	const dispatch = useAppDispatch();
	const navigate = useNavigate();
	return useMutation({
		mutationFn: async (token: string) => {
			const response = await axios.get<ProfileResponse>(
				userEndpoints.PROFILE_API,
				{
					headers: {
						Authorization: `Bearer ${token}`,
					},
				},
			);
			if (!response.data.success) {
				throw new Error(
					response.data.data.message || "Failed to fetch profile",
				);
			}
			return response.data;
		},
		onSuccess: (data) => {
			dispatch(
				setAuth({
					user: data.data.data,
					// permissions: data.data.permissions || ["view_home_tab", "view_dashboard_tab", "view_discom_tab", "view_circle_tab", "view_division_tab", "view_subdivision_tab", "view_feeder_tab", "view_consumer_tab", "view_consumer_data_tab", "view_forecast_tab", "view_weather_tab", "view_users_tab", "view_notifications_tab", "view_settings_tab"],
					// permissions: data.data.permissions || ["view_home_tab", "view_dashboard_tab", "view_feeder_tab", "view_consumer_tab", "view_consumer_data_tab", "view_forecast_tab", "view_weather_tab", "view_notifications_tab", "view_settings_tab"],
					permissions: data.data.permissions || [],
				}),
			);
		},
		onError: (error: any) => {
			const errorMessage =
				error.response?.data?.message ||
				error.message ||
				"Something went wrong!";
			toast.error(errorMessage);
			if (error.response?.status === 401) {
				dispatch(clearAuth());
				navigate("/auth/login");
			}
		},
	});
};

export const useForgotPasswordMutation = () => {
	return useMutation({
		mutationFn: async (data: ForgotPasswordData) => {
			try {
				const response = await axios.post<ForgotPasswordResponse>(
					userEndpoints.FORGOT_PASSWORD_API,
					data,
				);
				console.log(response.data);
				if (!response.data.success) {
					const errorMsg = response.data.data?.message || response.data.message || "Failed to send reset email";
					throw new Error(errorMsg);
				}
				return response.data;
			} catch (error: any) {
				let errorMessage = "Something went wrong!";
				if (error.response?.data) {
					errorMessage = error.response.data.data?.message || error.response.data.message || formatErrorMessage(error.response.data as ErrorResponse);
				} else if (error.message) {
					errorMessage = error.message;
				}
				throw new Error(errorMessage);
			}
		},
		onSuccess: (data) => {
			const msg = data.data?.message || data.message || "Reset email sent successfully!";
			toast.success(msg);
		},
		onError: (error: any) => {
			let errorMessage = error.message || "Something went wrong!";
			toast.error(errorMessage);
		},
	});
};

export const useVerifyResetPasswordMutation = () => {
	return useMutation({
		mutationFn: async (token: string) => {
			try {
				// Send token as query param, not in body
				const response = await axios.get<VerifyResetPasswordResponse>(
					`${userEndpoints.VERIFY_FORGOT_PASSWORD_REQUEST_API}/${encodeURIComponent(token)}`
				);
				if (!response.data.success) {
					const errorMsg = response.data.data?.message || response.data.message || "Invalid or expired reset link.";
					throw new Error(errorMsg);
				}
				return response.data;
			} catch (error: any) {
				let errorMessage = "Something went wrong!";
				if (error.response?.data) {
					errorMessage = error.response.data.data?.message || error.response.data.message || formatErrorMessage(error.response.data as ErrorResponse);
				} else if (error.message) {
					errorMessage = error.message;
				}
				throw new Error(errorMessage);
			}
		},
		onError: (error: any) => {
			let errorMessage = error.message || "Something went wrong!";
			toast.error(errorMessage);
		},
	});
};

export const useResetPasswordMutation = () => {
	return useMutation({
		mutationFn: async (data: ResetPasswordData) => {
			try {
				const response = await axios.post<ResetPasswordResponse>(
					`${userEndpoints.RESET_PASSWORD_API}/${encodeURIComponent(data.token)}`,
					{ password: data.password }
				);
				if (!response.data.success) {
					const errorMsg = response.data.data?.message || response.data.message || "Failed to reset password.";
					throw new Error(errorMsg);
				}
				return response.data;
			} catch (error: any) {
				let errorMessage = "Something went wrong!";
				if (error.response?.data) {
					errorMessage = error.response.data.data?.message || error.response.data.message || formatErrorMessage(error.response.data as ErrorResponse);
				} else if (error.message) {
					errorMessage = error.message;
				}
				throw new Error(errorMessage);
			}
		},
		onSuccess: (data) => {
			const msg = data.data?.message || data.message || "Password reset successfully!";
			toast.success(msg);
		},
		onError: (error: any) => {
			let errorMessage = error.message || "Something went wrong!";
			toast.error(errorMessage);
		},
	});
};

export const useLogoutMutation = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: async (token: string) => {
      try {
        await axios.get(userEndpoints.LOGOUT_API, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        });
      } catch (error: any) {
        // Even if error, proceed to clear auth and redirect
        let errorMessage = "Something went wrong!";
        if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.message) {
          errorMessage = error.message;
        }
        toast.error(errorMessage);
      }
    },
    onSettled: () => {
      dispatch(clearAuth());
      navigate("/auth/login");
    },
  });
};