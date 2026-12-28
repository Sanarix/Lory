import { useMutation, useQueryClient } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { CreateWeightPayload, WeightEntry } from '@/shared/types/domain'

export function useLogWeight() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateWeightPayload) =>
      http<WeightEntry>(endpoints.weights.create, { method: 'POST', body: payload }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weights'] })
      queryClient.invalidateQueries({ queryKey: ['stats', 'progress'] })
    },
  })
}