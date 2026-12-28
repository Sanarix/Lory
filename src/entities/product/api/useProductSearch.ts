import { useQuery } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { ProductSearchResponse } from '@/shared/types/domain'

export function useProductSearch(q: string, page = 1, limit = 20) {
  const trimmed = q.trim()

  return useQuery({
    queryKey: ['products', 'search', trimmed, page, limit],
    queryFn: () =>
      http<ProductSearchResponse>(endpoints.products.search(trimmed, page, limit)),
    enabled: trimmed.length >= 2,
    staleTime: 1000 * 60 * 5,
    retry: false,
  })
}