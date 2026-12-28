import { useQuery } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { Product } from '@/shared/types/domain'

export function useProduct(id: string) {
  return useQuery({
    queryKey: ['products', id],
    queryFn: () => http<Product>(endpoints.products.byId(id)),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    retry: false,
  })
}