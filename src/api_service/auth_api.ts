import { apiEndpoints } from "@/constants/api-endpoints";
import { api, unwrapApiResponse } from "@/lib/axios";
import type { LoginResponse, User } from "@/types/auth_types";
import type { ApiResponse } from "@/types/common_types";

export const Auth_LoginAPI = async (
  username: string,
  password: string
): Promise<LoginResponse> => {
  const response = await api.post<ApiResponse<LoginResponse>>(
    apiEndpoints.AuthLogin,
    { username, password }
  );
  return unwrapApiResponse(response.data);
};

export const Auth_MeAPI = async (): Promise<User> => {
  const response = await api.get<ApiResponse<User>>(apiEndpoints.AuthMe);
  return unwrapApiResponse(response.data);
};
