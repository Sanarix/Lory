import { useQuery } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { DailySummary, RangeSummary } from '@/shared/types/domain'

export function useDailySummary(date: string) {
  return useQuery({
    queryKey: ['meals', 'summary', 'day', date],
    queryFn: () => http<DailySummary>(endpoints.meals.summary({ date })),
    enabled: !!date,
    staleTime: 1000 * 30,
    retry: false,
  })
}

export function useRangeSummary(from: string, to: string) {
  return useQuery({
    queryKey: ['meals', 'summary', 'range', from, to],
    queryFn: () => http<RangeSummary>(endpoints.meals.summary({ from, to })),
    enabled: !!from && !!to,
    staleTime: 1000 * 30,
    retry: false,
  })
}