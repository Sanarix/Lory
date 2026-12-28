import { useQuery } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { ProgressStats } from '@/shared/types/domain'

export function useProgressStats(from: string, to: string) {
  return useQuery({
    queryKey: ['stats', 'progress', from, to],
    queryFn: () => http<ProgressStats>(endpoints.stats.progress(from, to)),
    enabled: !!from && !!to,
    staleTime: 1000 * 30,
    retry: false,
  })
}