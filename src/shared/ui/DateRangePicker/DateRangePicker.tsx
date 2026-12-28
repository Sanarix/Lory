import { useEffect, useRef, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import type { DateRange } from 'react-day-picker'
import { Calendar } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import 'react-day-picker/style.css'
import { useMediaQuery } from '@/shared/lib/useMediaQuery'

interface DateRangePickerProps {
  from?: string
  to?: string
  onSelectDay?: (date: string) => void
  onSelectRange?: (from: string, to: string) => void
}

function toISO(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function fromISO(s: string): Date | undefined {
  if (!s) return undefined
  const [y, m, d] = s.split('-').map(Number)
  if (!y || !m || !d) return undefined
  const dt = new Date(y, m - 1, d)
  return Number.isNaN(dt.getTime()) ? undefined : dt
}

export function DateRangePicker({
  from,
  to,
  onSelectDay,
  onSelectRange,
}: DateRangePickerProps) {
  const shouldReduceMotion = useReducedMotion()
  const isMobile = useMediaQuery('(max-width: 640px)')
  const rootRef = useRef<HTMLDivElement | null>(null)

  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'day' | 'range'>('day')
  const [range, setRange] = useState<DateRange | undefined>({
    from: fromISO(from ?? ''),
    to: fromISO(to ?? ''),
  })

  const label =
    mode === 'range' && range?.from
      ? range.to
        ? `${toISO(range.from)} — ${toISO(range.to)}`
        : `${toISO(range.from)} — …`
      : from ?? 'Pick a date'

      useEffect(() => {
        if (!open) return
      
        const onPointerDown = (e: MouseEvent | TouchEvent) => {
          const root = rootRef.current
          if (!root) return
          if (!root.contains(e.target as Node)) {
            setOpen(false)
          }
        }
      
        const onKeyDown = (e: KeyboardEvent) => {
          if (e.key === 'Escape') setOpen(false)
        }
      
        document.addEventListener('mousedown', onPointerDown)
        document.addEventListener('touchstart', onPointerDown)
        document.addEventListener('keydown', onKeyDown)
      
        return () => {
          document.removeEventListener('mousedown', onPointerDown)
          document.removeEventListener('touchstart', onPointerDown)
          document.removeEventListener('keydown', onKeyDown)
        }
      }, [open])

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm hover:bg-surface-muted"
      >
        <Calendar size={16} />
        {label}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={
              shouldReduceMotion ? false : { opacity: 0, y: -6, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion ? undefined : { opacity: 0, y: -6, scale: 0.98 }
            }
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="
            absolute left-1/2 z-30 mt-2 w-[min(92vw,360px)] -translate-x-1/2
            rounded-2xl border border-border bg-surface p-4 shadow-lg
            max-sm:fixed max-sm:left-4 max-sm:right-4 max-sm:top-28 max-sm:mx-auto max-sm:w-auto max-sm:translate-x-0
            sm:left-auto sm:right-0 sm:w-auto sm:translate-x-0
          "
          >
            <div className="mb-3 flex items-center gap-1 rounded-lg bg-surface-muted p-1 text-xs">
              <button
                type="button"
                onClick={() => setMode('day')}
                className={`flex-1 rounded-md px-3 py-1.5 ${
                  mode === 'day'
                    ? 'bg-surface text-accent shadow-sm'
                    : 'text-text-secondary'
                }`}
              >
                Day
              </button>
              <button
                type="button"
                onClick={() => setMode('range')}
                className={`flex-1 rounded-md px-3 py-1.5 ${
                  mode === 'range'
                    ? 'bg-surface text-accent shadow-sm'
                    : 'text-text-secondary'
                }`}
              >
                Range
              </button>
            </div>

            {mode === 'range' ? (
              <DayPicker
                mode="range"
                selected={range}
                onSelect={(r) => {
                  setRange(r)
                  if (r?.from && r?.to) {
                    onSelectRange?.(toISO(r.from), toISO(r.to))
                    setOpen(false)
                  }
                }}
                numberOfMonths={isMobile ? 1 : 2}
                className="lory-daypicker"
              />
            ) : (
              <DayPicker
                mode="single"
                selected={fromISO(from ?? '')}
                onSelect={(d) => {
                  if (d) {
                    onSelectDay?.(toISO(d))
                    setOpen(false)
                  }
                }}
                numberOfMonths={1}
                className="lory-daypicker"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}