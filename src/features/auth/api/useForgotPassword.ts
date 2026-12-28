import { useMutation } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { ForgotPasswordPayload } from '@/shared/types/domain'

export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) =>
      http<{ message: string }>(endpoints.auth.forgotPassword, {
        method: 'POST',
        body: payload,
        skipAuthEvent: true,
        skipAuthHeader: true,
      }),
  })
}