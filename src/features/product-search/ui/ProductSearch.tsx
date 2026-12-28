import { useEffect, useState } from 'react'
import { Search, Plus } from 'lucide-react'
import { useProductSearch } from '@/entities/product'
import { ApiError } from '@/shared/api/http'
import type { Product } from '@/shared/types/domain'
import { CreateProductModal } from '@/features/create-product'
/* import { useResubmitProduct } from '@/features/resubmit-product' */

interface ProductSearchProps {
  onSelect?: (product: Product) => void
  onCreate?: (query: string) => void
}

export function ProductSearch({ onSelect, onCreate }: ProductSearchProps) {
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')

  const [createOpen, setCreateOpen] = useState(false)
  const [createInitialName, setCreateInitialName] = useState('')
/*   const resubmit = useResubmitProduct() */

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 400)
    return () => clearTimeout(t)
  }, [query])

  const { data, isPending, isError, error } = useProductSearch(debounced)
  const trimmed = debounced.trim()
  const isTooShort = trimmed.length > 0 && trimmed.length < 2
  const isRateLimited = error instanceof ApiError && error.status === 429
  

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a product..."
          className="w-full rounded-lg border border-border bg-surface py-2.5 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-secondary/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
        />
      </div>

      {isTooShort && (
        <p className="text-xs text-text-secondary">Type at least 2 characters.</p>
      )}

      {isPending && trimmed.length >= 2 && (
        <p className="text-xs text-text-secondary">Searching…</p>
      )}

      {isRateLimited && (
        <p className="rounded-lg bg-warning-soft px-3 py-2 text-xs text-warning">
          Too many requests, try again in a minute.
        </p>
      )}

      {isError && !isRateLimited && (
        <p className="rounded-lg bg-error-soft px-3 py-2 text-xs text-error">
          Failed to load products.
        </p>
      )}

      {data?.partial && (
        <p className="rounded-lg bg-warning-soft px-3 py-2 text-xs text-warning">
          External catalog is temporarily unavailable — showing local results.
        </p>
      )}

      {data && data.items.length === 0 && (
        <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-text-secondary">
          Nothing found.
          <button
            type="button"
            onClick={() => {
              setCreateInitialName(trimmed)
              setCreateOpen(true)
            }}
            className="mt-2 inline-flex items-center gap-1 text-accent hover:underline"
          >
            <Plus size={14} /> Create custom product
          </button>
        </div>
      )}

      {data && data.items.length > 0 && (
        <ul className="max-h-64 divide-y divide-border overflow-y-auto rounded-lg border border-border bg-surface">
          {data.items.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                onClick={() => onSelect?.(product)}
                className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left hover:bg-surface-muted"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium">
                      {product.name}
                    </span>
                    {product.moderationStatus === 'pending' && (
                      <span className="rounded bg-warning-soft px-1.5 py-0.5 text-[10px] text-warning">
                        Pending
                      </span>
                    )}
                    {product.moderationStatus === 'rejected' && (
                      <>
                        <span className="rounded bg-error-soft px-1.5 py-0.5 text-[10px] text-error">
                          Rejected
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            /* resubmit.mutate(product.id) */
                          }}
                          className="text-[10px] text-accent underline"
                        >
                          Resubmit
                        </button>
                      </>
                    )}
                  </div>
                  {product.brand && (
                    <div className="truncate text-xs text-text-secondary">
                      {product.brand}
                    </div>
                  )}
                </div>
                <div className="shrink-0 text-right text-xs text-text-secondary">
                  <div>{product.caloriesPer100g} kcal / 100g</div>
                  <div>
                    P {product.proteinPer100g} · F {product.fatPer100g} · C{' '}
                    {product.carbsPer100g}
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
      {createOpen && (
        <CreateProductModal
          initialName={createInitialName}
          onClose={() => setCreateOpen(false)}
        />
      )}
    </div>
  )
}
