import { Flame, Scale, Target } from 'lucide-react'

interface DashboardMetricsProps {
  caloriesToday: number
  calorieGoal: number
  currentWeightKg: number | null
  goalWeightKg: number | null
}

export function DashboardMetrics({
  caloriesToday,
  calorieGoal,
  currentWeightKg,
  goalWeightKg,
}: DashboardMetricsProps) {
  const progress =
    calorieGoal > 0 ? Math.min((caloriesToday / calorieGoal) * 100, 100) : 0

  const toGoal =
    currentWeightKg != null && goalWeightKg != null
      ? Math.abs(goalWeightKg - currentWeightKg)
      : null

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {/* Calories */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="flex items-center gap-2 text-sm font-medium">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <Flame size={16} />
          </span>
          Calories today
        </div>
        <p className="mt-4 font-serif text-3xl">
          {caloriesToday.toLocaleString('en-US')}{' '}
          <span className="text-base text-text-secondary">kcal</span>
        </p>
        <div className="mt-2 flex items-center gap-3 text-xs text-text-secondary">
          <span>
            of{' '}
            {calorieGoal > 0
              ? calorieGoal.toLocaleString('en-US')
              : '—'}{' '}
            kcal daily target
          </span>
          <span className="ml-auto h-1.5 w-24 overflow-hidden rounded-full bg-surface-muted">
            <span
              className="block h-full rounded-full bg-accent"
              style={{ width: `${progress}%` }}
            />
          </span>
        </div>
      </div>

      {/* Current weight */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="flex items-center gap-2 text-sm font-medium">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-success-soft text-success">
            <Scale size={16} />
          </span>
          Current weight
        </div>
        <p className="mt-4 font-serif text-3xl">
          {currentWeightKg != null ? currentWeightKg.toFixed(1) : '—'}{' '}
          <span className="text-base text-text-secondary">kg</span>
        </p>
        <p className="mt-2 text-xs text-text-secondary">
          {currentWeightKg != null ? 'From your profile' : 'Not set yet'}
        </p>
      </div>

      {/* Goal weight */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="flex items-center gap-2 text-sm font-medium">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-muted text-text-primary">
            <Target size={16} />
          </span>
          Goal weight
        </div>
        <p className="mt-4 font-serif text-3xl">
          {goalWeightKg != null ? goalWeightKg.toFixed(1) : '—'}{' '}
          <span className="text-base text-text-secondary">kg</span>
        </p>
        <p className="mt-2 text-xs text-text-secondary">
          {toGoal != null ? `${toGoal.toFixed(1)} kg from your goal` : 'No goal set'}
        </p>
      </div>
    </div>
  )
}