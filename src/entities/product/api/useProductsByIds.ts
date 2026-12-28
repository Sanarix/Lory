import { useQuery } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { Product } from '@/shared/types/domain'

interface ProductsBatchResponse {
  items: Product[]
}

export function useProductsByIds(ids: string[]) {
  // убираем null/дубли и сортируем для стабильного queryKey
  const uniqueIds = Array.from(new Set(ids.filter(Boolean))).sort()

  return useQuery({
    queryKey: ['products', 'byIds', uniqueIds],
    queryFn: () =>
      http<ProductsBatchResponse>(endpoints.products.byIds(uniqueIds)),
    enabled: uniqueIds.length > 0,
    staleTime: 1000 * 60 * 5,
    retry: false,
  })
}