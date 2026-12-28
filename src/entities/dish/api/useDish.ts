import { useQuery } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { Dish } from '@/shared/types/domain'

export function useDish(id: string) {
  return useQuery({
    queryKey: ['dishes', id],
    queryFn: () => http<Dish>(endpoints.dishes.byId(id)),
    enabled: !!id,
    staleTime: 1000 * 60,
  })
}