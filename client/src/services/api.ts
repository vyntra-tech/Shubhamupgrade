import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { CLIENT_ENV } from "@/config/env";

export class ApiClientError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

export const apiClient = axios.create({
  baseURL: CLIENT_ENV.apiBaseUrl,
  withCredentials: true,
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

const inflightGetMap = new Map<string, Promise<unknown>>();

function extractErrorMessage(err: unknown): { message: string; status: number; details?: unknown } {
  if (err instanceof ApiClientError) {
    return { message: err.message, status: err.status, details: err.details };
  }

  if (axios.isAxiosError(err)) {
    const axiosErr = err as AxiosError<{
      error?: string;
      details?: { fieldErrors?: Record<string, string[] | undefined> };
    }>;
    const status = axiosErr.response?.status ?? 0;
    const data = axiosErr.response?.data;
    const fieldErrors = data?.details?.fieldErrors;
    const firstFieldMsg = fieldErrors
      ? Object.values(fieldErrors).flat().find(Boolean)
      : undefined;
    const message =
      firstFieldMsg ||
      data?.error ||
      axiosErr.message ||
      "Network request failed";
    return { message, status, details: data?.details };
  }

  return {
    message: err instanceof Error ? err.message : "Unexpected error",
    status: 500,
  };
}

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    if (axios.isAxiosError(error)) {
      const status = error.response?.status ?? 0;
      const reqUrl = error.config?.url || "";
      if (
        status === 401 &&
        reqUrl.includes("/admin") &&
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith("/admin/login")
      ) {
        window.location.assign("/admin/login?expired=1");
      }
    }

    const extracted = extractErrorMessage(error);
    return Promise.reject(
      new ApiClientError(extracted.message, extracted.status, extracted.details)
    );
  }
);

export async function apiGet<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const key = `${url}:${JSON.stringify(config?.params || {})}`;
  if (!config?.signal && inflightGetMap.has(key)) {
    return inflightGetMap.get(key) as Promise<T>;
  }

  const exec = apiClient
    .get<{ success: boolean; data: T }>(url, config)
    .then((res) => res.data.data);

  if (!config?.signal) {
    inflightGetMap.set(key, exec);
    exec.finally(() => inflightGetMap.delete(key));
  }

  return exec;
}

export async function apiPost<T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const res = await apiClient.post<{ success: boolean; data: T }>(url, body, config);
  return res.data.data;
}

export async function apiPut<T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const res = await apiClient.put<{ success: boolean; data: T }>(url, body, config);
  return res.data.data;
}

export async function apiPatch<T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const res = await apiClient.patch<{ success: boolean; data: T }>(url, body, config);
  return res.data.data;
}

export async function apiDelete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const res = await apiClient.delete<{ success: boolean; data: T }>(url, config);
  return res.data.data;
}
