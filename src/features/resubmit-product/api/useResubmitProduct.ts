import { useMutation, useQueryClient } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { endpoints } from '@/shared/api/endpoints'
import type { Product } from '@/shared/types/domain'

export function useResubmitProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) =>
      http<Product>(endpoints.products.resubmit(id), { method: 'POST' }),
    onSuccess: (product) => {
      queryClient.setQueryData(['products', product.id], product)
      queryClient.invalidateQueries({ queryKey: ['products', 'search'] })
    },
  })
}