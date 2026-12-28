import { useQuery } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { PaginatedDishes } from '@/shared/types/domain'

export function useDishes(page = 1, limit = 20) {
  return useQuery({
    queryKey: ['dishes', page, limit],
    queryFn: () => http<PaginatedDishes>(endpoints.dishes.list(page, limit)),
    staleTime: 1000 * 60,
  })
}