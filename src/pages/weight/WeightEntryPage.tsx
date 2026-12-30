import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Trash2 } from 'lucide-react'
import { useWeights } from '@/entities/weight'
import { useLogWeight, useDeleteWeight } from '@/features/log-weight'
import { ApiError } from '@/shared/api/http'
import { AnimatePresence, motion } from 'motion/react'
import type { WeightEntry } from '@/shared/types/domain'

function todayISO() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function formatDate(date: string): string {
  const d = new Date(`${date}T00:00:00`)
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function WeightEntryPage() {
  const navigate = useNavigate()
  const logWeight = useLogWeight()
  const deleteWeight = useDeleteWeight()

  const [date, setDate] = useState(todayISO())
  const [weightInput, setWeightInput] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<WeightEntry | null>(null)

  const { data, isPending } = useWeights({ limit: 20 })
  const entries = data?.items ?? []

  const existingForDate = entries.find((e) => e.date === date)

  const weight = Number(weightInput)
  const isValid = Number.isFinite(weight) && weight >= 20 && weight <= 300

  const onDateChange = (next: string) => {
    setDate(next)
    const found = entries.find((e) => e.date === next)
    if (found && !weightInput) {
      setWeightInput(String(found.weightKg))
    }
  }

  const submit = () => {
    if (!isValid) {
      setError('Enter weight between 20 and 300 kg')
      return
    }
    setError(null)

    logWeight.mutate(
      {
        date,
        weightKg: weight,
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          setWeightInput('')
          setNote('')
          setDate(todayISO())
        },
        onError: (e) => {
          if (e instanceof ApiError) setError(e.message)
          else setError('Failed to save weight')
        },
      },
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          Food journal / progress
        </p>
        <h1 className="mt-2 font-serif text-4xl">Weight entry</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Log a check-in and review recent entries.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        {/* Log weight */}
        <section className="self-start rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl">Log your weight</h2>
            <button
              type="button"
              onClick={() => navigate('/progress')}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-text-secondary hover:text-text-primary"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Weight</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  placeholder="72.4"
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                />
                <span className="inline-flex shrink-0 items-center rounded-lg border border-border bg-surface-muted px-3 py-2.5 text-xs font-medium text-text-secondary">
                  kg
                </span>
              </div>

              {existingForDate && (
                <p className="mt-1.5 text-xs text-text-secondary">
                  You already logged {existingForDate.weightKg.toFixed(1)} kg for
                  this day. Weight is recorded once per day — saving will update it.
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">Date</label>
              <input
                type="date"
                value={date}
                max={todayISO()}
                onChange={(e) => onDateChange(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Note (optional)
              </label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Morning check-in"
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-error-soft px-3 py-2 text-sm text-error">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={submit}
              disabled={!isValid || logWeight.isPending}
              className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
            >
              {logWeight.isPending ? 'Saving…' : 'Save weight'}
            </button>
          </div>
        </section>

        {/* History */}
        <section className="self-start rounded-2xl border border-border bg-surface p-5">
          <h2 className="font-serif text-xl">Weight history</h2>

          {isPending && (
            <div className="mt-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse rounded-lg bg-surface-muted"
                />
              ))}
            </div>
          )}

          {!isPending && entries.length === 0 && (
            <p className="mt-3 text-sm text-text-secondary">
              No weight entries yet.
            </p>
          )}

          {!isPending && entries.length > 0 && (
            <ul className="mt-4 divide-y divide-border">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-start justify-between gap-3 py-3"
                >
                  <div>
                    <div className="text-sm font-medium">
                      {formatDate(entry.date)}
                    </div>
                    {entry.note && (
                      <div className="text-xs text-text-secondary">
                        {entry.note}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">
                      {entry.weightKg.toFixed(1)} kg
                    </span>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(entry)}
                      className="text-text-secondary hover:text-error"
                      aria-label="Delete weight entry"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <AnimatePresence>
        {pendingDelete && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setPendingDelete(null)
            }}
          >
            <motion.div
              className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <h2 className="font-serif text-xl">Delete weight entry?</h2>
              <p className="mt-2 text-sm text-text-secondary">
                The entry for{' '}
                <span className="font-medium">{formatDate(pendingDelete.date)}</span> (
                {pendingDelete.weightKg.toFixed(1)} kg) will be removed. This cannot be undone.
              </p>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className="rounded-lg border border-border px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteWeight.mutate(pendingDelete.id, {
                      onSuccess: () => setPendingDelete(null),
                    })
                  }}
                  disabled={deleteWeight.isPending}
                  className="rounded-lg bg-error px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
                >
                  {deleteWeight.isPending ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}