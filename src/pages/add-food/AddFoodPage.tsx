import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Star, Trash2, Utensils } from 'lucide-react'
import { useDishes } from '@/entities/dish'
import { useDeleteDish, useUpdateDish } from '@/features/dish'
import { LogMealModal } from '@/features/log-meal'
import { ProductSearch } from '@/features/product-search'
import type { Dish, Product } from '@/shared/types/domain'
import { AnimatePresence, motion } from 'motion/react'

type Tab = 'dishes' | 'products'

type LogTarget =
  | { kind: 'dish'; dish: Dish }
  | { kind: 'product'; product: Product }

export function AddFoodPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('dishes')
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const [logTarget, setLogTarget] = useState<LogTarget | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Dish | null>(null)

  const { data, isPending, isError, refetch } = useDishes(page, 12)
  const updateDish = useUpdateDish()
  const deleteDish = useDeleteDish()

  const dishes = (data?.items ?? []).filter((d) =>
    d.name.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Food journal / new entry
          </p>
          <h1 className="mt-2 font-serif text-4xl">Add food</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Pick a saved dish or product, or create a new dish.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/food/add/new')}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
        >
          <Plus size={16} />
          Create dish
        </button>
      </div>

      <div className="grid max-w-md grid-cols-2 rounded-xl bg-surface-muted p-1">
        <button
          type="button"
          onClick={() => setTab('dishes')}
          className={`rounded-lg py-2 text-center text-sm font-medium transition-colors ${
            tab === 'dishes'
              ? 'bg-surface text-accent shadow-sm'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          My dishes
        </button>
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`rounded-lg py-2 text-center text-sm font-medium transition-colors ${
            tab === 'products'
              ? 'bg-surface text-accent shadow-sm'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Products
        </button>
      </div>

      {tab === 'dishes' && (
        <>
          <div className="relative max-w-md">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes..."
              className="w-full rounded-lg border border-border bg-surface py-2.5 pl-9 pr-3 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
            />
          </div>

          {isPending && (
            <div className="grid gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-56 animate-pulse rounded-2xl border border-border bg-surface"
                />
              ))}
            </div>
          )}

          {isError && (
            <div className="rounded-2xl border border-border bg-error-soft p-4 text-sm text-error">
              Failed to load dishes.{' '}
              <button type="button" onClick={() => refetch()} className="underline">
                Retry
              </button>
            </div>
          )}

          {!isPending && !isError && dishes.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
              <p className="font-serif text-xl">No dishes yet</p>
              <p className="mt-1 text-sm text-text-secondary">
                Create your first dish from products.
              </p>
              <button
                type="button"
                onClick={() => navigate('/food/add/new')}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
              >
                <Plus size={16} />
                Create dish
              </button>
            </div>
          )}

          {dishes.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {dishes.map((dish) => (
                <article
                  key={dish.id}
                  className="rounded-2xl border border-border bg-surface p-5"
                >
                  <div className="mb-3 flex items-start justify-between">
                    <div className="h-28 w-full rounded-xl bg-bg-brand" />
                    <button
                      type="button"
                      onClick={() =>
                        updateDish.mutate({
                          id: dish.id,
                          payload: { isFavorite: !dish.isFavorite },
                        })
                      }
                      className="ml-3 text-text-secondary hover:text-accent"
                      aria-label="Toggle favorite"
                    >
                      <Star
                        size={18}
                        fill={dish.isFavorite ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  <h2 className="text-lg font-semibold">{dish.name}</h2>
                  <p className="text-sm text-accent">
                    {dish.calories} kcal · {dish.totalWeightG} g
                  </p>

                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded-lg bg-success-soft p-2">
                      <div className="font-semibold">{dish.protein} g</div>
                      <div className="text-text-secondary">Protein</div>
                    </div>
                    <div className="rounded-lg bg-surface-muted p-2">
                      <div className="font-semibold">{dish.carbs} g</div>
                      <div className="text-text-secondary">Carbs</div>
                    </div>
                    <div className="rounded-lg bg-accent-soft p-2">
                      <div className="font-semibold">{dish.fat} g</div>
                      <div className="text-text-secondary">Fat</div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setLogTarget({ kind: 'dish', dish })}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-accent-hover"
                    >
                      <Utensils size={15} />
                      Log meal
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/food/add/new?id=${dish.id}`)}
                      className="rounded-lg border border-border px-3 py-2 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(dish)}
                      className="rounded-lg border border-border px-3 py-2 text-sm text-text-secondary hover:text-error"
                      aria-label="Delete dish"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-border px-3 py-1.5 text-sm disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-text-secondary">
                {data.page} / {data.totalPages}
              </span>
              <button
                type="button"
                disabled={!data.hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-border px-3 py-1.5 text-sm disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {tab === 'products' && (
        <div className="max-w-xl">
          <ProductSearch
            onSelect={(product) => setLogTarget({ kind: 'product', product })}
          />
        </div>
      )}

      {logTarget && (
        <LogMealModal target={logTarget} onClose={() => setLogTarget(null)} />
      )}
      <AnimatePresence>
        {pendingDelete && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setPendingDelete(null)
            }}
          >
            <motion.div
              className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <h2 className="font-serif text-xl">Delete dish?</h2>
              <p className="mt-2 text-sm text-text-secondary">
                “{pendingDelete.name}” will be removed from your saved dishes. This
                cannot be undone.
              </p>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className="rounded-lg border border-border px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteDish.mutate(pendingDelete.id, {
                      onSuccess: () => setPendingDelete(null),
                    })
                  }}
                  disabled={deleteDish.isPending}
                  className="rounded-lg bg-error px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
                >
                  {deleteDish.isPending ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    
  )
}