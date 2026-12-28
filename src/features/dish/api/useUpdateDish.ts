import { useMutation, useQueryClient } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { Dish, UpdateDishDto } from '@/shared/types/domain'

export function useUpdateDish() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateDishDto }) =>
      http<Dish>(endpoints.dishes.update(id), {
        method: 'PATCH',
        body: payload,
      }),
    onSuccess: (dish) => {
      queryClient.setQueryData(['dishes', dish.id], dish)
      queryClient.invalidateQueries({ queryKey: ['dishes'] })
    },
  })
}