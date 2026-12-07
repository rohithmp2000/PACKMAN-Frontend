import { apiEndpoints } from "@/constants/api-endpoints";
import { api, unwrapApiResponse } from "@/lib/axios";
import type { ApiResponse } from "@/types/common_types";
import type { Product } from "@/types/product_types";

export interface ProductRequestPayload {
  name: string;
  description?: string;
  price: number;
  categoryId: number;
  isActive: boolean;
  removeImage?: boolean;
  imageBase64?: string | null;
  imageFileName?: string | null;
}

export interface ProductQueryParams {
  categoryId?: number;
  search?: string;
  activeOnly?: boolean;
}

export const Product_GetAllAPI = async (
  params?: ProductQueryParams
): Promise<Product[]> => {
  const response = await api.get<ApiResponse<Product[]>>(
    apiEndpoints.ProductSelect,
    { params }
  );
  return unwrapApiResponse(response.data);
};

export const Product_CreateAPI = async (
  payload: ProductRequestPayload
): Promise<Product> => {
  const response = await api.post<ApiResponse<Product>>(
    apiEndpoints.ProductCreate,
    payload
  );
  return unwrapApiResponse(response.data);
};

export const Product_UpdateAPI = async (
  id: number,
  payload: ProductRequestPayload
): Promise<Product> => {
  const response = await api.put<ApiResponse<Product>>(
    apiEndpoints.ProductUpdate(id),
    payload
  );
  return unwrapApiResponse(response.data);
};

export const Product_DeleteAPI = async (id: number): Promise<void> => {
  await api.delete<ApiResponse<unknown>>(apiEndpoints.ProductDelete(id));
};
