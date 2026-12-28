import { motion, useReducedMotion } from 'motion/react'
import { Trash2 } from 'lucide-react'
import type { MealEntry, MealType } from '@/shared/types/domain'

const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'BREAKFAST',
  lunch: 'LUNCH',
  dinner: 'DINNER',
  snack: 'SNACK',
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

function formatTime(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

interface DiaryTimelineProps {
  entries: MealEntry[]
  isRange: boolean
  onDelete: (entry: MealEntry) => void
}

export function DiaryTimeline({ entries, isRange, onDelete }: DiaryTimelineProps) {
  const shouldReduceMotion = useReducedMotion()

  const groups: [string, MealEntry[]][] = []
  if (isRange) {
    const map = new Map<string, MealEntry[]>()
    for (const e of entries) {
      const list = map.get(e.date) ?? []
      list.push(e)
      map.set(e.date, list)
    }
    groups.push(...Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b)))
  } else {
    groups.push([entries[0]?.date ?? '', entries])
  }

  return (
    <div className="space-y-6">
      {groups.map(([dateKey, list]) => (
        <div key={dateKey}>
          {isRange && (
            <h2 className="mb-2 font-serif text-xl">{formatDisplayDate(dateKey)}</h2>
          )}
          <section className="rounded-2xl border border-border bg-surface">
            <ul className="divide-y divide-border">
              {list.map((entry, index) => (
                <motion.li
                  key={entry.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.18,
                    delay: Math.min(index * 0.03, 0.2),
                  }}
                  className="flex items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-accent-soft px-2 py-0.5 text-[10px] font-semibold tracking-wide text-accent">
                        {MEAL_LABELS[entry.mealType]}
                      </span>
                      <span className="text-xs text-text-secondary">
                        {formatTime(entry.createdAt)}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-sm font-medium">
                      {entry.name}
                    </div>
                    <div className="text-xs text-text-secondary">
                      {entry.grams} g · P {entry.protein} · F {entry.fat} · C{' '}
                      {entry.carbs}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <span className="text-sm font-semibold">
                      {entry.calories} kcal
                    </span>
                    <button
                      type="button"
                      onClick={() => onDelete(entry)}
                      className="text-text-secondary hover:text-error"
                      aria-label="Delete entry"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.li>
              ))}
            </ul>
          </section>
        </div>
      ))}
    </div>
  )
}