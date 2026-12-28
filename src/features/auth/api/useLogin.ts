import { useMutation, useQueryClient } from "@tanstack/react-query";
import { http, setToken } from "@/shared/api/http";
import { endpoints } from "@/shared/api/endpoints";
import type { User } from "@/entities/user";

interface LoginPayload {email: string;  password: string};
interface AuthResponse {user: User; token: string}

export function useLogin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: LoginPayload) => 
      http<AuthResponse>(endpoints.auth.login, {
        method: 'POST',
        body: payload,
        skipAuthEvent: true,
        skipAuthHeader: true,
      }),
      onSuccess: ({ user, token }) => {
        setToken(token)
        queryClient.setQueryData(['me'], user)
      },
  })
}