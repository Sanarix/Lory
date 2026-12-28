import { useMutation, useQueryClient } from '@tanstack/react-query'
import { http, setToken } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { AuthResponse } from '@/shared/types/domain'

interface RegisterPayload {
  email: string
  password: string
  name?: string
}

export function useRegister() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: RegisterPayload) =>
      http<AuthResponse>(endpoints.auth.register, {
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