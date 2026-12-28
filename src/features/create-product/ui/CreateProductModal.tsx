import { useState } from 'react'
import { X } from 'lucide-react'
import { useCreateProduct } from '../api/useCreateProduct'
import { ApiError } from '@/shared/api/http'
import type { CreateProductPayload } from '@/shared/types/domain'

interface CreateProductModalProps {
  initialName?: string
  onClose: () => void
  onCreated?: (productId: string) => void
}

export function CreateProductModal({
  initialName = '',
  onClose,
  onCreated,
}: CreateProductModalProps) {
  const createProduct = useCreateProduct()

  const [name, setName] = useState(initialName)
  const [brand, setBrand] = useState('')
  const [category, setCategory] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [fat, setFat] = useState('')
  const [carbs, setCarbs] = useState('')
  const [error, setError] = useState<string | null>(null)

  const num = (v: string) => (v.trim() === '' ? 0 : Number(v))
  const isValid =
    name.trim().length > 0 &&
    Number.isFinite(num(calories)) &&
    Number.isFinite(num(protein)) &&
    Number.isFinite(num(fat)) &&
    Number.isFinite(num(carbs)) &&
    num(calories) >= 0 &&
    num(protein) >= 0 &&
    num(fat) >= 0 &&
    num(carbs) >= 0

  const submit = () => {
    if (!isValid) {
      setError('Fill the name and valid non-negative macros')
      return
    }
    setError(null)

    const payload: CreateProductPayload = {
      name: name.trim(),
      brand: brand.trim() || undefined,
      category: category.trim() || undefined,
      caloriesPer100g: num(calories),
      proteinPer100g: num(protein),
      fatPer100g: num(fat),
      carbsPer100g: num(carbs),
    }

    createProduct.mutate(payload, {
      onSuccess: (product) => {
        onCreated?.(product.id)
        onClose()
      },
      onError: (e) => {
        if (e instanceof ApiError) setError(e.message)
        else setError('Failed to create product')
      },
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border bg-surface p-5"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-serif text-xl">Create product</h2>
            <p className="mt-1 text-xs text-text-secondary">
              Custom products are saved as pending until reviewed.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-text-secondary hover:text-text-primary"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium">Name *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My protein bar"
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium">Brand</label>
              <input
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Category</label>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Calories / 100g
              </label>
              <input
                type="number"
                min={0}
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">
                Protein / 100g
              </label>
              <input
                type="number"
                min={0}
                step="0.1"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Fat / 100g</label>
              <input
                type="number"
                min={0}
                step="0.1"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">
                Carbs / 100g
              </label>
              <input
                type="number"
                min={0}
                step="0.1"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-error-soft px-3 py-2 text-sm text-error">
              {error}
            </p>
          )}
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border px-4 py-2 text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={!isValid || createProduct.isPending}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
          >
            {createProduct.isPending ? 'Creating…' : 'Create product'}
          </button>
        </div>
      </div>
    </div>
  )
}