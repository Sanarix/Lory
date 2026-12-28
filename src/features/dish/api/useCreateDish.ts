import { useMutation, useQueryClient } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { CreateDishDto, Dish } from '@/shared/types/domain'

export function useCreateDish() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateDishDto) =>
      http<Dish>(endpoints.dishes.create, {
        method: 'POST',
        body: payload,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dishes'] })
    },
  })
}