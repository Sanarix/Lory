import { useMutation, useQueryClient } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { CreateMealEntryPayload, MealEntry } from '@/shared/types/domain'

export function useLogMeal() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateMealEntryPayload) =>
      http<MealEntry>(endpoints.meals.create, {
        method: 'POST',
        body: payload,
      }),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['meals'] })
      queryClient.invalidateQueries({ queryKey: ['meals', 'summary', vars.date] })
    },
  })
}