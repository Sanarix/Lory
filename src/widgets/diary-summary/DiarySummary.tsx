interface DiarySummaryProps {
  calories: number
  calorieGoal: number
  protein: number
  fat: number
  carbs: number
  rangeInfo?: { days: number; averageCalories: number } | null
}

export function DiarySummary({
  calories,
  calorieGoal,
  protein,
  fat,
  carbs,
  rangeInfo,
}: DiarySummaryProps) {
  const progress =
    calorieGoal > 0 ? Math.min((calories / calorieGoal) * 100, 100) : 0

  return (
    <section className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
            Calories
          </p>
          <p className="mt-1 font-serif text-3xl">
            {calories.toLocaleString('en-US')}{' '}
            <span className="text-base text-text-secondary">
              / {calorieGoal > 0 ? calorieGoal.toLocaleString('en-US') : '—'} kcal
            </span>
          </p>
          {rangeInfo && (
            <p className="mt-1 text-xs text-text-secondary">
              {rangeInfo.days} days · avg {rangeInfo.averageCalories} kcal/day
            </p>
          )}
        </div>
        <div className="flex gap-3 text-sm">
          <div className="rounded-lg bg-success-soft px-3 py-2">
            <div className="font-semibold">{protein} g</div>
            <div className="text-xs text-text-secondary">Protein</div>
          </div>
          <div className="rounded-lg bg-surface-muted px-3 py-2">
            <div className="font-semibold">{carbs} g</div>
            <div className="text-xs text-text-secondary">Carbs</div>
          </div>
          <div className="rounded-lg bg-accent-soft px-3 py-2">
            <div className="font-semibold">{fat} g</div>
            <div className="text-xs text-text-secondary">Fat</div>
          </div>
        </div>
      </div>

      {calorieGoal > 0 && (
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </section>
  )
}