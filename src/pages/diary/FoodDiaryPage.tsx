import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useMeals, useDailySummary, useRangeSummary } from '@/entities/meal'
import { useDeleteMeal } from '@/features/log-meal'
import { ConfirmDeleteMealModal } from '@/features/log-meal'
import { DiarySummary } from '@/widgets/diary-summary'
import { DiaryTimeline } from '@/widgets/diary-timeline'
import { DateRangePicker } from '@/shared/ui/DateRangePicker'
import type { MealEntry } from '@/shared/types/domain'

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function formatDisplayDate(date: string): string {
  const d = new Date(`${date}T00:00:00`)
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function FoodDiaryPage() {
  const navigate = useNavigate()
  const params = useParams<{ date?: string }>()
  const [searchParams, setSearchParams] = useSearchParams()

  const dayDate = params.date ?? todayISO()
  const from = searchParams.get('from') ?? ''
  const to = searchParams.get('to') ?? ''
  const isRange = Boolean(from && to) && !params.date

  const mealsQuery = useMeals(isRange ? { from, to } : { date: dayDate })
  const { data: summary } = useDailySummary(dayDate)
  const { data: rangeSummary } = useRangeSummary(from, to)

  const deleteMeal = useDeleteMeal()
  const [pendingDelete, setPendingDelete] = useState<MealEntry | null>(null)

  const entries = mealsQuery.data?.items ?? []

  const openAdd = () => {
    navigate(`/food/add?date=${isRange ? to : dayDate}`)
  }

  const calories = isRange ? (rangeSummary?.calories ?? 0) : (summary?.calories ?? 0)
  const calorieGoal = isRange
    ? (rangeSummary?.calorieGoal ?? 0)
    : (summary?.calorieGoal ?? 0)
  const protein = isRange ? (rangeSummary?.protein ?? 0) : (summary?.protein ?? 0)
  const fat = isRange ? (rangeSummary?.fat ?? 0) : (summary?.fat ?? 0)
  const carbs = isRange ? (rangeSummary?.carbs ?? 0) : (summary?.carbs ?? 0)

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Food journal / diary
          </p>
          <h1 className="mt-2 font-serif text-4xl">Food diary</h1>
          <p className="mt-1 text-sm text-text-secondary">
            {isRange
              ? `Entries from ${formatDisplayDate(from)} to ${formatDisplayDate(to)}.`
              : `Everything you logged on ${formatDisplayDate(dayDate)}.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
        <DateRangePicker
          from={isRange ? from : dayDate}
          to={isRange ? to : dayDate}
          onSelectDay={(next) => {
            setSearchParams({})
            navigate(`/diary/${next}`)
          }}
          onSelectRange={(nextFrom, nextTo) => {
            setSearchParams({ from: nextFrom, to: nextTo })
            navigate('/diary')
          }}
        />
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-accent-hover"
          >
            <Plus size={15} />
            Add food
          </button>
        </div>
      </div>

      <DiarySummary
        calories={calories}
        calorieGoal={calorieGoal}
        protein={protein}
        fat={fat}
        carbs={carbs}
        rangeInfo={
          isRange
            ? {
                days: rangeSummary?.days ?? 0,
                averageCalories: rangeSummary?.averageCalories ?? 0,
              }
            : null
        }
      />

      {mealsQuery.isPending && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-2xl border border-border bg-surface"
            />
          ))}
        </div>
      )}

      {mealsQuery.isError && (
        <div className="rounded-2xl border border-border bg-error-soft p-4 text-sm text-error">
          Failed to load diary.{' '}
          <button
            type="button"
            onClick={() => mealsQuery.refetch()}
            className="underline"
          >
            Retry
          </button>
        </div>
      )}

      {!mealsQuery.isPending && !mealsQuery.isError && entries.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="font-serif text-xl">Nothing logged yet</p>
          <p className="mt-1 text-sm text-text-secondary">
            {isRange
              ? 'No entries in this period.'
              : 'Add your first meal for this day.'}
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
          >
            <Plus size={16} />
            Add food
          </button>
        </div>
      )}

      {!mealsQuery.isPending && !mealsQuery.isError && entries.length > 0 && (
        <DiaryTimeline
          entries={entries}
          isRange={isRange}
          onDelete={setPendingDelete}
        />
      )}

      <ConfirmDeleteMealModal
        entry={pendingDelete}
        isPending={deleteMeal.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return
          deleteMeal.mutate(pendingDelete.id, {
            onSuccess: () => setPendingDelete(null),
          })
        }}
      />
    </div>
  )
}