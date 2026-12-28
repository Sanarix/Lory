import { useMutation, useQueryClient } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { OnboardingPayload, User } from '@/shared/types/domain'

export function useCompleteOnboarding() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: OnboardingPayload) =>
      http<User>(endpoints.users.me, {
        method: 'PATCH',
        body: { ...payload, onboardingCompleted: true },
      }),
    onSuccess: (user) => {
      queryClient.setQueryData(['me'], user)
    },
  })
}