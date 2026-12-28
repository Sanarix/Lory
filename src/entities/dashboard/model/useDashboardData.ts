import { useMemo } from 'react'
import { useDailySummary, useRangeSummary, useMeals } from '@/entities/meal'
import { useAuthStore } from '@/entities/user'
import { useLatestWeight } from '@/entities/weight'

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

export interface DashboardDay {
  label: string
  calories: number
}

export function useDashboardData(date = todayISO()) {
  const user = useAuthStore((s) => s.user)

  const from = shiftDate(date, -6)

  const dailySummary = useDailySummary(date)
  const rangeSummary = useRangeSummary(from, date)
  const meals = useMeals({ date })
  const latestWeight = useLatestWeight()

  const weeklyDays: DashboardDay[] = useMemo(() => {
    const perDay = rangeSummary.data?.perDay ?? []
    const map = new Map(perDay.map((d) => [d.date, d.calories]))

    const days: DashboardDay[] = []
    for (let i = 6; i >= 0; i--) {
      const d = shiftDate(date, -i)
      const dt = new Date(`${d}T00:00:00`)
      const label = dt.toLocaleDateString('en-US', {
        weekday: 'short',
        day: 'numeric',
      })
      days.push({ label, calories: map.get(d) ?? 0 })
    }
    return days
  }, [rangeSummary.data, date])

  const entries = meals.data?.items ?? []
  const lastMeal = entries.length > 0 ? entries[entries.length - 1] : null

  const caloriesToday = dailySummary.data?.calories ?? 0
  const calorieGoal = dailySummary.data?.calorieGoal ?? user?.dailyCalorieGoal ?? 0

  const currentWeightKg =
  latestWeight.data?.weightKg ?? user?.weightKg ?? null
  const goalWeightKg = user?.targetWeightKg ?? null

  return {
    isLoading:
      dailySummary.isPending ||
      rangeSummary.isPending ||
      meals.isPending ||
      latestWeight.isPending,
    isError:
      dailySummary.isError ||
      rangeSummary.isError ||
      meals.isError ||
      latestWeight.isError,
    refetch: () => {
      dailySummary.refetch()
      rangeSummary.refetch()
      meals.refetch()
      latestWeight.refetch()
    },
    caloriesToday,
    calorieGoal,
    protein: dailySummary.data?.protein ?? 0,
    fat: dailySummary.data?.fat ?? 0,
    carbs: dailySummary.data?.carbs ?? 0,
    currentWeightKg,
    goalWeightKg,
    weeklyDays,
    lastMeal,
  }
}