import { apiEndpoints } from "@/constants/api-endpoints";
import { api, unwrapApiResponse } from "@/lib/axios";
import type { ApiResponse } from "@/types/common_types";
import type { OrderHeader } from "@/types/order_types";

export interface OrderItemPayload {
  productId: number;
  quantity: number;
}

export const Order_GetAllAPI = async (): Promise<OrderHeader[]> => {
  const response = await api.get<ApiResponse<OrderHeader[]>>(
    apiEndpoints.OrderSelect
  );
  return unwrapApiResponse(response.data);
};

export const Order_GetByIdAPI = async (id: number): Promise<OrderHeader> => {
  const response = await api.get<ApiResponse<OrderHeader>>(
    apiEndpoints.OrderById(id)
  );
  return unwrapApiResponse(response.data);
};

export const Order_CreateAPI = async (
  items: OrderItemPayload[]
): Promise<OrderHeader> => {
  const response = await api.post<ApiResponse<OrderHeader>>(
    apiEndpoints.OrderCreate,
    { items }
  );
  return unwrapApiResponse(response.data);
};
