import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { MealEntry } from '@/shared/types/domain'

interface ConfirmDeleteMealModalProps {
  entry: MealEntry | null
  isPending: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function ConfirmDeleteMealModal({
  entry,
  isPending,
  onCancel,
  onConfirm,
}: ConfirmDeleteMealModalProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <AnimatePresence>
      {entry && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onCancel()
          }}
        >
          <motion.div
            className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5"
            initial={
              shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 8 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }
            }
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <h2 className="font-serif text-xl">Delete entry?</h2>
            <p className="mt-2 text-sm text-text-secondary">
              “{entry.name}” will be removed from your diary. This cannot be undone.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-lg border border-border px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={isPending}
                className="rounded-lg bg-error px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                {isPending ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}