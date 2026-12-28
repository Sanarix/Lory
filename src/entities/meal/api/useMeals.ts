import { useQuery } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { PaginatedMeals } from '@/shared/types/domain'

export interface UseMealsParams {
  date?: string
  from?: string
  to?: string
  mealType?: string
  page?: number
  limit?: number
}

export function useMeals(params: UseMealsParams) {
  const enabled = Boolean(params.date || (params.from && params.to))

  return useQuery({
    queryKey: [
      'meals',
      params.date ?? `${params.from ?? ''}_${params.to ?? ''}`,
      params.mealType ?? 'all',
      params.page ?? 1,
      params.limit ?? 100,
    ],
    queryFn: () => http<PaginatedMeals>(endpoints.meals.list(params)),
    enabled,
    staleTime: 1000 * 30,
    retry: false,
  })
}