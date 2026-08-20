import axios from "axios";
import { useAdminAuthStore } from "../store/adminAuthStore";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const publicApi = axios.create({ baseURL: API_URL });

export const adminApi = axios.create({ baseURL: API_URL });

adminApi.interceptors.request.use((config) => {
  const token = useAdminAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAdminAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export const caseApi = axios.create({ baseURL: API_URL });

export function setCaseToken(token: string | null) {
  if (token) {
    caseApi.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete caseApi.defaults.headers.common.Authorization;
  }
}

export function apiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const detail = err.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg;
  }
  return fallback;
}
