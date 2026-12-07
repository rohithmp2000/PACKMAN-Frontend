import { apiEndpoints } from "@/constants/api-endpoints";
import { api, unwrapApiResponse } from "@/lib/axios";
import type { Category } from "@/types/category_types";
import type { ApiResponse } from "@/types/common_types";

export interface CategoryRequestPayload {
  name: string;
  description?: string;
  isActive: boolean;
  removeImage?: boolean;
  imageBase64?: string | null;
  imageFileName?: string | null;
}

export const Category_GetAllAPI = async (
  activeOnly = false
): Promise<Category[]> => {
  const response = await api.get<ApiResponse<Category[]>>(
    apiEndpoints.CategorySelect,
    { params: { activeOnly } }
  );
  return unwrapApiResponse(response.data);
};

export const Category_CreateAPI = async (
  payload: CategoryRequestPayload
): Promise<Category> => {
  const response = await api.post<ApiResponse<Category>>(
    apiEndpoints.CategoryCreate,
    payload
  );
  return unwrapApiResponse(response.data);
};

export const Category_UpdateAPI = async (
  id: number,
  payload: CategoryRequestPayload
): Promise<Category> => {
  const response = await api.put<ApiResponse<Category>>(
    apiEndpoints.CategoryUpdate(id),
    payload
  );
  return unwrapApiResponse(response.data);
};

export const Category_DeleteAPI = async (id: number): Promise<void> => {
  await api.delete<ApiResponse<unknown>>(apiEndpoints.CategoryDelete(id));
};
