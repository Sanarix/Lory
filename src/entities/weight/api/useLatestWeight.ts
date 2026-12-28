import { useQuery } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { WeightEntry } from '@/shared/types/domain'

export function useLatestWeight() {
  return useQuery({
    queryKey: ['weights', 'latest'],
    queryFn: () => http<WeightEntry | null>(endpoints.weights.latest),
    staleTime: 1000 * 60,
    retry: false,
  })
}