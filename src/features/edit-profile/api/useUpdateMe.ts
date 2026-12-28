import { useMutation, useQueryClient } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import { useAuthStore } from '@/entities/user'
import type { UpdateUserPayload, User } from '@/shared/types/domain'

export function useUpdateMe() {
  const queryClient = useQueryClient()
  const setUser = useAuthStore((s) => s.setUser)

  return useMutation({
    mutationFn: (payload: UpdateUserPayload) =>
      http<User>(endpoints.users.me, {
        method: 'PATCH',
        body: payload,
      }),
    onSuccess: (user) => {
      queryClient.setQueryData(['me'], user)
      setUser(user)
    },
  })
}