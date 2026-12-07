import { useSyncExternalStore } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Category_CreateAPI,
  Category_DeleteAPI,
  Category_GetAllAPI,
  Category_UpdateAPI,
  type CategoryRequestPayload,
} from "@/api_service/category_api";
import { queryKeys } from "@/constants/query-keys";
import { getStoredToken } from "@/lib/auth";
import { extractApiError } from "@/lib/axios";

const emptySubscribe = () => () => {};

export const useCategory = (activeOnly = false) => {
  const hasToken = useSyncExternalStore(
    emptySubscribe,
    () => Boolean(getStoredToken()),
    () => false
  );

  return useQuery({
    queryKey: [queryKeys.categories, activeOnly],
    queryFn: () => Category_GetAllAPI(activeOnly),
    enabled: hasToken,
  });
};

export const useCategoryMutations = () => {
  const queryClient = useQueryClient();

  const saveCategory = useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id?: number;
      payload: CategoryRequestPayload;
    }) => {
      if (id !== undefined) {
        return Category_UpdateAPI(id, payload);
      }
      return Category_CreateAPI(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKeys.categories] });
    },
    onError: (err) => {
      toast.error(extractApiError(err));
    },
  });

  const deleteCategory = useMutation({
    mutationFn: (id: number) => Category_DeleteAPI(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKeys.categories] });
      toast.success("Category deleted");
    },
    onError: (err) => {
      toast.error(extractApiError(err));
    },
  });

  return {
    saveCategory,
    deleteCategory,
    isPending: saveCategory.isPending || deleteCategory.isPending,
  };
};
