import { useSyncExternalStore } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Order_CreateAPI,
  Order_GetAllAPI,
  Order_GetByIdAPI,
  type OrderItemPayload,
} from "@/api_service/order_api";
import { queryKeys } from "@/constants/query-keys";
import { getStoredToken } from "@/lib/auth";
import { extractApiError } from "@/lib/axios";
import type { OrderHeader } from "@/types/order_types";

const emptySubscribe = () => () => {};

export const useOrder = () => {
  const hasToken = useSyncExternalStore(
    emptySubscribe,
    () => Boolean(getStoredToken()),
    () => false
  );

  return useQuery({
    queryKey: [queryKeys.orders],
    queryFn: Order_GetAllAPI,
    enabled: hasToken,
  });
};

export const useOrderById = (id: number | null) => {
  const hasToken = useSyncExternalStore(
    emptySubscribe,
    () => Boolean(getStoredToken()),
    () => false
  );

  return useQuery({
    queryKey: [queryKeys.orders, id],
    queryFn: () => Order_GetByIdAPI(id!),
    enabled: hasToken && id !== null,
  });
};

export const useOrderMutations = (options?: {
  onSuccess?: (order: OrderHeader) => void;
}) => {
  const queryClient = useQueryClient();

  const createOrder = useMutation({
    mutationFn: (items: OrderItemPayload[]) => Order_CreateAPI(items),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: [queryKeys.orders] });
      toast.success(`Order ${order.orderNumber} saved!`);
      options?.onSuccess?.(order);
    },
    onError: (err) => {
      toast.error(extractApiError(err));
    },
  });

  return {
    createOrder,
    isPending: createOrder.isPending,
  };
};
