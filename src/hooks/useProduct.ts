import { useSyncExternalStore } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Product_CreateAPI,
  Product_DeleteAPI,
  Product_GetAllAPI,
  Product_UpdateAPI,
  type ProductQueryParams,
  type ProductRequestPayload,
} from "@/api_service/product_api";
import { queryKeys } from "@/constants/query-keys";
import { getStoredToken } from "@/lib/auth";
import { extractApiError } from "@/lib/axios";

const emptySubscribe = () => () => {};

export const useProduct = (params?: ProductQueryParams) => {
  const hasToken = useSyncExternalStore(
    emptySubscribe,
    () => Boolean(getStoredToken()),
    () => false
  );

  return useQuery({
    queryKey: [
      queryKeys.products,
      params?.categoryId ?? null,
      params?.search ?? "",
      params?.activeOnly ?? false,
    ],
    queryFn: () => Product_GetAllAPI(params),
    enabled: hasToken,
  });
};

export const useProductMutations = () => {
  const queryClient = useQueryClient();

  const saveProduct = useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id?: number;
      payload: ProductRequestPayload;
    }) => {
      if (id !== undefined) {
        return Product_UpdateAPI(id, payload);
      }
      return Product_CreateAPI(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKeys.products] });
      queryClient.invalidateQueries({ queryKey: [queryKeys.categories] });
    },
    onError: (err) => {
      toast.error(extractApiError(err));
    },
  });

  const deleteProduct = useMutation({
    mutationFn: (id: number) => Product_DeleteAPI(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKeys.products] });
      queryClient.invalidateQueries({ queryKey: [queryKeys.categories] });
      toast.success("Product deleted");
    },
    onError: (err) => {
      toast.error(extractApiError(err));
    },
  });

  return {
    saveProduct,
    deleteProduct,
    isPending: saveProduct.isPending || deleteProduct.isPending,
  };
};
