import { useMutation, useQueryClient } from '@tanstack/react-query'
import { http, setToken } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import { useAuthStore } from '@/entities/user'

export function useLogout() {
  const queryClient = useQueryClient()
  const reset = useAuthStore((s) => s.reset)

  return useMutation({
    mutationFn: () => http<void>(endpoints.auth.logout, { method: 'POST' }),
    onSuccess: () => {
      setToken(null)
      reset()
      queryClient.clear()
    },
  })
}