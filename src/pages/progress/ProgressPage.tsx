import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useProgressStats } from '@/entities/stats'
import { WeightTrendChart } from '@/widgets/weight-trend-chart'
import { CalorieIntakeChart } from '@/widgets/calorie-intake-chart'

type Period = '7d' | '30d' | '1y'

function todayISO() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function shiftDate(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() + days)
  const yy = dt.getFullYear()
  const mm = String(dt.getMonth() + 1).padStart(2, '0')
  const dd = String(dt.getDate()).padStart(2, '0')
  return `${yy}-${mm}-${dd}`
}

function periodToDays(period: Period): number {
  if (period === '7d') return 7
  if (period === '30d') return 30
  return 365
}

export function ProgressPage() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState<Period>('7d')

  const to = todayISO()
  const days = periodToDays(period)
  const from = shiftDate(to, -(days - 1))

  const { data, isPending, isError, refetch } = useProgressStats(from, to)

  const weightSeries = data?.weightSeries ?? []
  const calorieSeries = data?.calorieSeries ?? []

  const avgWeightLabel = useMemo(() => {
    if (data?.avgWeight == null) return '—'
    return `${data.avgWeight.toFixed(1)} kg`
  }, [data?.avgWeight])

  const deltaLabel = useMemo(() => {
    if (data?.weightDelta == null) return 'Not enough data'
    const sign = data.weightDelta > 0 ? '+' : ''
    return `${sign}${data.weightDelta.toFixed(1)} kg this period`
  }, [data?.weightDelta])

  const avgCaloriesLabel =
    data?.avgCalories != null ? data.avgCalories.toLocaleString('en-US') : '—'

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          Food journal / progress
        </p>
        <h1 className="mt-2 font-serif text-4xl">Progress</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Track the trends, not just the day.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-surface-muted p-1 text-sm">
          {(['7d', '30d', '1y'] as Period[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded-lg px-3 py-1.5 ${
                period === p
                  ? 'bg-surface text-accent shadow-sm'
                  : 'text-text-secondary'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => navigate('/weight')}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
        >
          <Plus size={16} />
          Log weight
        </button>
      </div>

      {isPending && (
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-border bg-surface"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="rounded-2xl border border-border bg-error-soft p-4 text-sm text-error">
          Failed to load progress.{' '}
          <button type="button" onClick={() => refetch()} className="underline">
            Retry
          </button>
        </div>
      )}

      {!isPending && !isError && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-surface p-5">
              <p className="text-xs text-text-secondary">Avg. weight</p>
              <p className="mt-2 font-serif text-3xl">{avgWeightLabel}</p>
              <p className="mt-1 text-xs text-text-secondary">{deltaLabel}</p>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5">
              <p className="text-xs text-text-secondary">Avg. intake</p>
              <p className="mt-2 font-serif text-3xl">{avgCaloriesLabel}</p>
              <p className="mt-1 text-xs text-text-secondary">
                kcal / day · goal{' '}
                {data?.calorieGoal != null
                  ? data.calorieGoal.toLocaleString('en-US')
                  : '—'}
              </p>
            </div>

            <div className="rounded-2xl bg-success-soft p-5">
              <p className="text-xs text-success">Logging streak</p>
              <p className="mt-2 font-serif text-3xl">
                {data?.loggedDays ?? 0} days
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                Meals logged in this period
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="min-w-0 rounded-2xl border border-border bg-surface p-5">
              <h2 className="font-serif text-xl">Weight trend</h2>
              <p className="mb-3 text-xs text-text-secondary">
                kg · {from} — {to}
              </p>
              <WeightTrendChart data={weightSeries} />
            </section>

            <section className="min-w-0 rounded-2xl border border-border bg-surface p-5">
              <h2 className="font-serif text-xl">Calorie intake</h2>
              <p className="mb-3 text-xs text-text-secondary">
                kcal / day · goal{' '}
                {data?.calorieGoal != null
                  ? data.calorieGoal.toLocaleString('en-US')
                  : '—'}
              </p>
              <CalorieIntakeChart
                data={calorieSeries}
                calorieGoal={data?.calorieGoal ?? null}
              />
            </section>
          </div>
        </>
      )}
    </div>
  )
}