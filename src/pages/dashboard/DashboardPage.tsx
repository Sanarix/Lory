import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/entities/user'
import { useDashboardData } from '@/entities/dashboard'
import { DashboardMetrics } from '@/widgets/dashboard-metrics'
import { WeeklyTrendsChart } from '@/widgets/weight-chart'
import { LastMealCard } from '@/widgets/last-meal'
import { DateRangePicker } from '@/shared/ui/DateRangePicker'
import { Plus } from 'lucide-react'

export function DashboardPage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const firstName = user?.name?.split(' ')[0] ?? 'there'
  const today = new Date()
  const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const data = useDashboardData()

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Food journal / overview
          </p>
          <h1 className="mt-2 font-serif text-4xl">
            Good afternoon, {firstName}.
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Here’s where your nutrition and weight stand today.
          </p>
        </div>

        <div className="flex items-center gap-2">
        <DateRangePicker
          from={todayISO}
          to={todayISO}
          onSelectDay={(next) => navigate(`/diary/${next}`)}
          onSelectRange={(nextFrom, nextTo) => {
            navigate(`/diary?from=${nextFrom}&to=${nextTo}`)
          }}
        />
          <button
            type="button"
            onClick={() => navigate('/food/add')}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
          >
            <Plus size={16} />
            Add food
          </button>
        </div>
      </div>

      <DashboardMetrics
        caloriesToday={data.caloriesToday}
        calorieGoal={data.calorieGoal}
        currentWeightKg={data.currentWeightKg}
        goalWeightKg={data.goalWeightKg}
      />

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-6">
        <section className="min-w-0 rounded-2xl border border-border bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl">Weekly trends</h2>
                <p className="text-xs text-text-secondary">Last 7 days</p>
              </div>
            </div>
            <WeeklyTrendsChart
              days={data.weeklyDays}
              calorieGoal={data.calorieGoal}
              goalWeightKg={data.goalWeightKg}
            />
          </section>

          <section className="rounded-2xl bg-success-soft p-5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-success">
              Weight recommendation
            </p>
            <h3 className="mt-1 font-serif text-xl">Look at the weekly trend</h3>
            <p className="mt-2 text-sm text-text-secondary">
              Daily weight can fluctuate. If you track it, try weighing yourself
              under similar conditions and compare weekly averages.
            </p>
          </section>
        </div>

        <LastMealCard meal={data.lastMeal} />
      </div>
    </div>
  )
}