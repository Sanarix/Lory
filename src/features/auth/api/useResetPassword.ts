import { useMutation } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { ResetPasswordPayload } from '@/shared/types/domain'

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) =>
      http<{ message: string }>(endpoints.auth.resetPassword, {
        method: 'POST',
        body: payload,
        skipAuthEvent: true,
        skipAuthHeader: true,
      }),
  })
}