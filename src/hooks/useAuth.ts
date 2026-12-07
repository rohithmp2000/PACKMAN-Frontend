import { useMutation, useQuery } from "@tanstack/react-query";
import { Auth_LoginAPI, Auth_MeAPI } from "@/api_service/auth_api";
import { queryKeys } from "@/constants/query-keys";
import type { LoginResponse } from "@/types/auth_types";

export const useAuthMe = (enabled = true) => {
  return useQuery({
    queryKey: [queryKeys.authMe],
    queryFn: Auth_MeAPI,
    enabled,
  });
};

export const useLoginMutation = (options?: {
  onSuccess?: (data: LoginResponse) => void;
  onError?: (error: unknown) => void;
}) => {
  return useMutation({
    mutationFn: ({ user, pass }: { user: string; pass: string }) =>
      Auth_LoginAPI(user, pass),
    onSuccess: options?.onSuccess,
    onError: options?.onError,
  });
};
