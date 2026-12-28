import { useMutation, useQueryClient } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'

export function useDeleteDish() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) =>
      http<void>(endpoints.dishes.remove(id), { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dishes'] })
    },
  })
}