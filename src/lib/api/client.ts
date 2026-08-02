import axios from "axios";
import { getValidSession, useAuthStore } from "@/lib/auth/auth-store";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

export interface ApiError {
  message: string;
  status: number;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

// Read the token from the store at call time, not at module load —
// fixes the old apps' bug of reading localStorage once at import time,
// which meant a fresh login after page load was never picked up.
apiClient.interceptors.request.use((config) => {
  const session = getValidSession();
  if (session) {
    config.headers.Authorization = `Bearer ${session.token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? 0;

    if (status === 401) {
      useAuthStore.getState().clearSession();
    }

    // The backend has no consistent error shape (controllers variably
    // return null or a plain string, no @ControllerAdvice) — normalize
    // whatever comes back into one predictable shape for callers.
    const rawMessage = error.response?.data;
    const message =
      typeof rawMessage === "string" && rawMessage.length > 0
        ? rawMessage
        : (rawMessage?.message ?? error.message ?? "Something went wrong");

    const apiError: ApiError = { message, status };
    return Promise.reject(apiError);
  },
);
