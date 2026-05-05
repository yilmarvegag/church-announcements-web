import axios, { AxiosError, type AxiosInstance } from "axios";
import type { ApiResponse } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://localhost:7100";
const API_VERSION = "v1";

// Error tipado que incluye los campos de validación
export class ApiValidationError extends Error {
  public errors: { field: string; message: string }[];
  constructor(message: string, errors: { field: string; message: string }[]) {
    super(message);
    this.errors = errors;
  }
}

function createApiClient(token?: string): AxiosInstance {
  const client = axios.create({
    baseURL: `${API_URL}/api/${API_VERSION}`,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    timeout: 15_000,
  });

  client.interceptors.response.use(
    (res) => res,
    (error: AxiosError<ApiResponse<unknown>>) => {
      const data = error.response?.data;
      console.error(error);
      const msg = data?.message ?? error.message;
      const errors = data?.errors ?? [];

      if (errors.length > 0) {
        return Promise.reject(new ApiValidationError(msg, errors));
      }
      return Promise.reject(new Error(msg));
    },
  );

  return client;
}

export const publicApi = createApiClient();
export const authApi = (token: string) => createApiClient(token);

export async function fetchPublic<T>(path: string): Promise<T> {
  const { data } = await publicApi.get<ApiResponse<T>>(path);
  if (!data.data) throw new Error(data.message);
  return data.data;
}

export async function fetchAuth<T>(path: string, token: string): Promise<T> {
  const { data } = await authApi(token).get<ApiResponse<T>>(path);
  if (!data.data) throw new Error(data.message);
  return data.data;
}

export async function postAuth<TReq, TRes>(
  path: string,
  body: TReq,
  token: string,
): Promise<TRes> {
  const { data } = await authApi(token).post<ApiResponse<TRes>>(path, body);
  return data.data as TRes;
}

export async function putAuth<TReq, TRes>(
  path: string,
  body: TReq,
  token: string,
): Promise<TRes> {
  const { data } = await authApi(token).put<ApiResponse<TRes>>(path, body);
  return data.data as TRes;
}

export async function patchAuth<TRes>(
  path: string,
  token: string,
): Promise<TRes> {
  const { data } = await authApi(token).patch<ApiResponse<TRes>>(path);
  return data.data as TRes;
}

export async function deleteAuth(path: string, token: string): Promise<void> {
  await authApi(token).delete(path);
}
