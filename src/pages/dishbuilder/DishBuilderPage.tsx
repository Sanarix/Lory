import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useDish } from '@/entities/dish'
import { useProductsByIds } from '@/entities/product'
import { useCreateDish, useUpdateDish } from '@/features/dish'
import { ProductSearch } from '@/features/product-search'
import { calcDishNutrition } from '@/shared/lib/nutrition'
import type { Product } from '@/shared/types/domain'
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react'

interface DraftIngredient {
  key: string
  productId: string | null
  productName: string
  grams: number
  caloriesPer100g?: number
  proteinPer100g?: number
  fatPer100g?: number
  carbsPer100g?: number
  missing?: boolean
}

export function DishBuilderPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const editId = params.get('id') ?? ''

  const { data: existing, isPending: isLoadingDish } = useDish(editId)
  const createDish = useCreateDish()
  const updateDish = useUpdateDish()

  const [name, setName] = useState('')
  const [ingredients, setIngredients] = useState<DraftIngredient[]>([])
  const [showPicker, setShowPicker] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 1. Заполняем форму при редактировании
  useEffect(() => {
    if (!existing) return
    setName(existing.name)
    setIngredients(
      existing.ingredients.map((ing) => ({
        key: ing.id,
        productId: ing.productId ?? null,
        productName: ing.productName,
        grams: ing.grams,
        missing: !ing.productId,
      })),
    )
  }, [existing])

  // 2. Дозапрашиваем продукты по productId
  const idsToFetch = useMemo(
    () =>
      (existing?.ingredients ?? [])
        .map((i) => i.productId)
        .filter((id): id is string => !!id),
    [existing],
  )

  const { data: productsBatch } = useProductsByIds(idsToFetch)

  // 3. Подставляем КБЖУ из Map, когда пришли продукты
  useEffect(() => {
    if (!productsBatch) return
    const map = new Map(productsBatch.items.map((p) => [p.id, p]))

    setIngredients((prev) =>
      prev.map((ing) => {
        if (!ing.productId) return { ...ing, missing: true }
        const p = map.get(ing.productId)
        if (!p) return { ...ing, missing: true }
        return {
          ...ing,
          productName: p.name,
          caloriesPer100g: p.caloriesPer100g,
          proteinPer100g: p.proteinPer100g,
          fatPer100g: p.fatPer100g,
          carbsPer100g: p.carbsPer100g,
          missing: false,
        }
      }),
    )
  }, [productsBatch])

  const totals = useMemo(() => calcDishNutrition(ingredients), [ingredients])

  const addIngredient = (product: Product) => {
    setIngredients((prev) => {
      const found = prev.find((i) => i.productId === product.id)
      if (found) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, grams: i.grams + 100 } : i,
        )
      }
      return [
        ...prev,
        {
          key: crypto.randomUUID(),
          productId: product.id,
          productName: product.name,
          grams: 100,
          caloriesPer100g: product.caloriesPer100g,
          proteinPer100g: product.proteinPer100g,
          fatPer100g: product.fatPer100g,
          carbsPer100g: product.carbsPer100g,
          missing: false,
        },
      ]
    })
    setShowPicker(false)
  }

  const updateGrams = (key: string, grams: number) => {
    setIngredients((prev) =>
      prev.map((i) => (i.key === key ? { ...i, grams } : i)),
    )
  }

  const removeIngredient = (key: string) => {
    setIngredients((prev) => prev.filter((i) => i.key !== key))
  }

  const save = () => {
    if (!name.trim()) {
      setError('Dish name is required')
      return
    }
    const validIngredients = ingredients.filter((i) => i.productId && !i.missing)
    if (validIngredients.length === 0) {
      setError('Add at least one available ingredient')
      return
    }

    const payload = {
      name: name.trim(),
      ingredients: validIngredients.map((i) => ({
        productId: i.productId as string,
        grams: i.grams,
      })),
      isFavorite: existing?.isFavorite ?? false,
    }

    setError(null)

    if (editId) {
      updateDish.mutate(
        { id: editId, payload },
        {
          onSuccess: () => navigate('/food/add'),
          onError: (e) =>
            setError(e instanceof Error ? e.message : 'Failed to save'),
        },
      )
    } else {
      createDish.mutate(payload, {
        onSuccess: () => navigate('/food/add'),
        onError: (e) =>
          setError(e instanceof Error ? e.message : 'Failed to save'),
      })
    }
  }

  if (editId && isLoadingDish) {
    return <div className="p-8 text-sm text-text-secondary">Loading dish…</div>
  }

  const isSaving = createDish.isPending || updateDish.isPending

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          Food journal / new entry
        </p>
        <h1 className="mt-2 font-serif text-4xl">Build a dish</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Pick ingredients and portions to see the nutrition for your dish.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-serif text-xl">Dish details</h2>
            <p className="mt-1 text-xs text-text-secondary">
              Name your dish and choose when you ate it.
            </p>

            <div className="mt-4">
              <label className="mb-1.5 block text-sm font-medium">Dish name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Chicken grain bowl"
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-serif text-xl">Ingredients</h2>
              <span className="text-xs text-text-secondary">
                {ingredients.length} ingredients
              </span>
            </div>

            {ingredients.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-4 text-sm text-text-secondary">
                No ingredients yet — add from products.
              </p>
            ) : (
              <div>
                {/* Шапка таблицы */}
                <div className="mb-2 grid grid-cols-[1fr_130px_90px_28px] gap-3 rounded-lg bg-surface-muted px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                  <span>Product</span>
                  <span>Portion</span>
                  <span className="text-right">Calories</span>
                  <span />
                </div>

                <ul className="divide-y divide-border">
                  {ingredients.map((ing) => {
                    const kcal =
                      ing.caloriesPer100g != null
                        ? Math.round((ing.caloriesPer100g * ing.grams) / 100)
                        : null

                    return (
                      <li
                        key={ing.key}
                        className={`grid grid-cols-[1fr_130px_90px_28px] items-center gap-3 py-2.5 ${
                          ing.missing ? 'opacity-60' : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-sm">
                            <span className="truncate">{ing.productName}</span>
                            {ing.missing && (
                              <span className="rounded bg-error-soft px-1.5 py-0.5 text-[10px] text-error">
                                Unavailable
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={1}
                            value={ing.grams}
                            onChange={(e) =>
                              updateGrams(ing.key, Number(e.target.value))
                            }
                            className="w-20 rounded-lg border border-border px-2 py-1 text-right text-sm"
                          />
                          <span className="text-xs text-text-secondary">g</span>
                        </div>

                        <span className="text-right text-sm text-text-secondary">
                          {kcal != null ? `${kcal} kcal` : '—'}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeIngredient(ing.key)}
                          className="justify-self-end text-text-secondary hover:text-error"
                          aria-label="Remove ingredient"
                        >
                          <Trash2 size={16} />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowPicker((v) => !v)}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-accent hover:bg-accent-soft"
            >
              <Plus size={16} />
              Add an ingredient
              {showPicker ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {showPicker && (
              <div className="mt-3">
                <ProductSearch
                  onSelect={addIngredient}
                  onCreate={(q) => console.log('create product', q)}
                />
              </div>
            )}

            {error && (
              <p className="mt-3 rounded-lg bg-error-soft px-3 py-2 text-sm text-error">
                {error}
              </p>
            )}

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => navigate('/food/add')}
                className="rounded-lg border border-border px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={save}
                disabled={isSaving}
                className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
              >
                {isSaving ? 'Saving…' : 'Save dish'}
              </button>
            </div>
          </section>
        </div>

        <aside className="space-y-4 self-start rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-serif text-xl">Nutrition preview</h2>
              <p className="text-xs text-text-secondary">
                Updates as you edit ingredients and portions.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2 py-1 text-[10px] font-semibold text-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              LIVE
            </span>
          </div>

          <div className="rounded-xl bg-accent-soft p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-accent">
              Total energy
            </p>
            <p className="mt-1 font-serif text-4xl text-accent">
              {totals.calories} <span className="text-base">kcal</span>
            </p>
            <div className="mt-1 flex justify-between text-xs text-text-secondary">
              <span>{totals.totalWeightG} g total weight</span>
              <span>1 serving</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-lg bg-success-soft p-2">
              <div className="font-semibold">{totals.protein} g</div>
              <div className="text-text-secondary">Protein</div>
            </div>
            <div className="rounded-lg bg-surface-muted p-2">
              <div className="font-semibold">{totals.carbs} g</div>
              <div className="text-text-secondary">Carbs</div>
            </div>
            <div className="rounded-lg bg-accent-soft p-2">
              <div className="font-semibold">{totals.fat} g</div>
              <div className="text-text-secondary">Fat</div>
            </div>
          </div>

          <div className="border-t border-border pt-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
              Dish composition
            </p>
            <p className="mt-1 text-sm font-medium">{name || 'Untitled dish'}</p>
            <p className="mt-1 text-xs text-text-secondary">
              {ingredients
                .map((i) => `${i.productName} (${i.grams} g)`)
                .join(', ') || 'No ingredients yet'}
            </p>
            <p className="mt-2 text-xs text-text-secondary">
              Estimated nutrition for the full dish.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}