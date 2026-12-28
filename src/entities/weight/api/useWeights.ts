import { useQuery } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { PaginatedWeights } from '@/shared/types/domain'

export function useWeights(params: { from?: string; to?: string; page?: number; limit?: number }) {
  return useQuery({
    queryKey: ['weights', params.from ?? '', params.to ?? '', params.page ?? 1, params.limit ?? 20],
    queryFn: () => http<PaginatedWeights>(endpoints.weights.list(params)),
    staleTime: 1000 * 30,
    retry: false,
  })
}