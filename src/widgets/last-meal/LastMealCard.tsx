import { Utensils } from 'lucide-react'
import type { MealEntry } from '@/shared/types/domain'

const MEAL_LABEL: Record<MealEntry['mealType'], string> = {
  breakfast: 'BREAKFAST',
  lunch: 'LUNCH',
  dinner: 'DINNER',
  snack: 'SNACK',
}

function formatTime(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

export function LastMealCard({ meal }: { meal: MealEntry | null }) {
  if (!meal) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="font-serif text-xl">Last meal</h2>
        <p className="mt-2 text-sm text-text-secondary">
          No meals logged today yet.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-serif text-xl">Last meal</h2>
          <p className="text-xs text-text-secondary">
            Today at {formatTime(meal.createdAt)}
          </p>
        </div>
        <span className="rounded-md bg-accent-soft px-2 py-1 text-[10px] font-semibold tracking-wide text-accent">
          {MEAL_LABEL[meal.mealType]}
        </span>
      </div>

      <div className="my-4 flex h-32 items-center justify-center rounded-xl bg-bg-brand text-text-secondary">
        <Utensils size={28} />
      </div>

      <h3 className="text-lg font-semibold">{meal.name}</h3>
      <p className="text-sm text-accent">
        {meal.calories} kcal · {meal.grams} g
      </p>

      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-lg bg-success-soft p-2">
          <div className="font-semibold">{meal.protein} g</div>
          <div className="text-text-secondary">Protein</div>
        </div>
        <div className="rounded-lg bg-surface-muted p-2">
          <div className="font-semibold">{meal.carbs} g</div>
          <div className="text-text-secondary">Carbs</div>
        </div>
        <div className="rounded-lg bg-accent-soft p-2">
          <div className="font-semibold">{meal.fat} g</div>
          <div className="text-text-secondary">Fat</div>
        </div>
      </div>
    </div>
  )
}