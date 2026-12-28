import { motion, useReducedMotion } from 'motion/react';

interface PageLoaderProps {
  fullscreen?: boolean;
  label?: string;
}

export function PageLoader({ fullscreen = true, label}: PageLoaderProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div
      className={
        fullscreen
        ? 'fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg-page'
        : 'flex flex-col items-center justify-center py-12' 
      }
      role="status"
      aria-live="polite"
    >
      <motion.div
        className="relative h-14 w-14"
        animate={shouldReduceMotion ? undefined : { rotate: 360 }}
        transition={
          shouldReduceMotion
          ? undefined
          : { duration: 1.1, repeat: Infinity, ease: 'linear' }
        }
      >
        {/* трек */}
        <span className="absolute inset-0 rounded-full border-4 border-accent-soft" />
        {/* вращающаяся дуга */}
        <span className="absolute inset-0 rounded-full border-4 border-transparent border-t-accent border-r-accent/60" />
      </motion.div>
      {label && (
        <motion.p
          className="mt-4 text-sm text-text-secondary"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.25 }}
        >
          {label}
        </motion.p>
      )}
    </div>
  )
}