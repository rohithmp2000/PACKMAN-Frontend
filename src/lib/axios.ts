import axios, { type AxiosError } from "axios";
import { clearAuthSession, getStoredToken } from "@/lib/auth";
import type { ApiResponse } from "@/types/common_types";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      const isLoginRequest = error.config?.url?.includes("/api/auth/login");
      if (!isLoginRequest) {
        clearAuthSession();
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  },
);

export function unwrapApiResponse<T>(payload: ApiResponse<T>): T {
  if (!payload.isSuccess) {
    const errMsg =
      payload.errorMessages?.[0] ?? payload.message ?? "Request failed.";
    throw new Error(errMsg);
  }
  return payload.result;
}

export function extractApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<
      ApiResponse<unknown> & { message?: string }
    >;
    const data = axiosErr.response?.data;
    if (data?.errorMessages && data.errorMessages.length > 0) {
      return data.errorMessages[0];
    }
    if (data?.message) {
      return data.message;
    }
    if (!axiosErr.response) {
      return "Unable to connect to the server. Please ensure the backend API is running.";
    }
    if (axiosErr.message) {
      return axiosErr.message;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "An unexpected error occurred.";
}

export function getImageUrl(
  imageUrl: string | null | undefined,
): string | null {
  if (!imageUrl) return null;
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }
  return `${API_BASE_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}
