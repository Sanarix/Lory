import { useState } from 'react'
import { X } from 'lucide-react'
import { useLogMeal } from '../api/useLogMeal'
import type { Dish, Product } from '@/shared/types/domain'

type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
}

type LogTarget =
  | { kind: 'dish'; dish: Dish }
  | { kind: 'product'; product: Product }

interface LogMealModalProps {
  target: LogTarget
  defaultMealType?: MealType
  date?: string
  onClose: () => void
}

export function LogMealModal({
  target,
  defaultMealType = 'lunch',
  date,
  onClose,
}: LogMealModalProps) {
  const logMeal = useLogMeal()
  const [mealType, setMealType] = useState<MealType>(defaultMealType)

  const initialGrams =
    target.kind === 'dish' ? target.dish.totalWeightG : 100
  const [gramsInput, setGramsInput] = useState<string>(String(initialGrams))

  const grams = Number(gramsInput)
  const isValidGrams = Number.isFinite(grams) && grams >= 1

  const baseName =
    target.kind === 'dish' ? target.dish.name : target.product.name

  const per100 =
    target.kind === 'dish'
      ? {
          calories: (target.dish.calories / target.dish.totalWeightG) * 100,
          protein: (target.dish.protein / target.dish.totalWeightG) * 100,
          fat: (target.dish.fat / target.dish.totalWeightG) * 100,
          carbs: (target.dish.carbs / target.dish.totalWeightG) * 100,
        }
      : {
          calories: target.product.caloriesPer100g,
          protein: target.product.proteinPer100g,
          fat: target.product.fatPer100g,
          carbs: target.product.carbsPer100g,
        }

  const k = isValidGrams ? grams / 100 : 0
  const calories = Math.round(per100.calories * k)
  const protein = Math.round(per100.protein * k * 10) / 10
  const fat = Math.round(per100.fat * k * 10) / 10
  const carbs = Math.round(per100.carbs * k * 10) / 10

  const submit = () => {
    if (!isValidGrams) return

    const day = date ?? new Date().toISOString().slice(0, 10)
    const payload =
      target.kind === 'dish'
        ? {
            date: day,
            mealType,
            dishId: target.dish.id,
            grams,
          }
        : {
            date: day,
            mealType,
            productId: target.product.id,
            grams,
          }

    logMeal.mutate(payload, {
      onSuccess: onClose,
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
        className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-serif text-xl">Log meal</h2>
            <p className="mt-1 text-sm text-text-secondary">{baseName}</p>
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

        <div className="mt-4">
          <label className="mb-1.5 block text-sm font-medium">
            Portion (g)
          </label>
          <input
            type="number"
            min={1}
            value={gramsInput}
            onChange={(e) => setGramsInput(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
          />
        </div>

        <div className="mt-4">
          <p className="mb-2 text-sm font-medium">Meal type</p>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(MEAL_LABELS) as MealType[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMealType(m)}
                className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                  mealType === m
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-border text-text-secondary hover:border-accent/50'
                }`}
              >
                {MEAL_LABELS[m]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 rounded-lg bg-surface-muted p-3 text-sm">
          <div className="flex justify-between">
            <span>Calories</span>
            <span className="font-semibold">{calories} kcal</span>
          </div>
          <div className="mt-1 flex justify-between text-xs text-text-secondary">
            <span>
              P {protein} · F {fat} · C {carbs}
            </span>
            <span>{isValidGrams ? `${grams} g` : '—'}</span>
          </div>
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
            disabled={!isValidGrams || logMeal.isPending}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
          >
            {logMeal.isPending ? 'Saving…' : 'Log meal'}
          </button>
        </div>
      </div>
    </div>
  )
}