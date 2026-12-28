import { Outlet } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'

export function AuthLayout() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div className="min-h-dvh grid lg:grid-cols-[minmax(0,46%)_1fr] bg-bg-page">
      {/* Левая бренд-панель — только на десктопе */}
      <aside className="relative hidden lg:flex flex-col justify-between bg-bg-brand p-10 xl:p-14">
        <header className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            ✦
          </span>
          <span className="font-serif text-2xl text-text-primary">Lory</span>
        </header>

        <div className="max-w-md">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-accent">
            Your food journal
          </p>
          <h1 className="font-serif text-4xl xl:text-5xl leading-[1.05] text-text-primary">
            Know what’s
            <br />
            <em className="text-accent">on your plate.</em>
          </h1>
          <p className="mt-5 text-base text-text-secondary">
            Log your meals and see how your nutrition and weight change over time.
          </p>
        </div>

        {/* Иллюстрация тарелки — заглушка, заменишь на свой SVG/PNG */}
        <div className="my-8 flex items-center justify-center">
          <div className="h-56 w-56 rounded-full border-[6px] border-accent/80 bg-surface flex items-center justify-center text-text-secondary text-sm">
            illustration
          </div>
        </div>

        <footer className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-text-secondary">
          <span>Lory / Food Journal</span>
          <span>Est. 2026</span>
        </footer>
      </aside>

      {/* Правая колонка — форма */}
      <main className="flex items-center justify-center px-5 py-10 sm:px-8">
        <motion.div
          className="w-full max-w-md"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  )
}