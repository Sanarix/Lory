import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { ArrowRight, ArrowLeft } from 'lucide-react'
import { Button } from '@/shared/ui/Button'
import { useAuthStore } from '@/entities/user'
import { useCompleteOnboarding } from '@/features/onboarding/api/useCompleteOnboarding'
import { calcBmr, calcTdee, calcDailyCalories } from '@/shared/lib/nutrition'
import type {
  ActivityLevel,
  Gender,
  GoalType,
  OnboardingPayload,
} from '@/shared/types/domain'

const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sedentary (little or no exercise)',
  light: 'Light (1–3 days/week)',
  moderate: 'Moderate (3–5 days/week)',
  active: 'Active (6–7 days/week)',
  very_active: 'Very active (physical job / 2× day)',
}

const GOAL_LABELS: Record<GoalType, string> = {
  lose: 'Lose weight',
  maintain: 'Maintain weight',
  gain: 'Gain weight',
}

export function OnboardingPage() {
  const navigate = useNavigate()
  const shouldReduceMotion = useReducedMotion()
  const user = useAuthStore((s) => s.user)
  const complete = useCompleteOnboarding()

  const [step, setStep] = useState(0)
  const [gender, setGender] = useState<Gender>('female')
  const [age, setAge] = useState<number>(30)
  const [heightCm, setHeightCm] = useState<number>(170)
  const [weightKg, setWeightKg] = useState<number>(70)
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate')
  const [goalType, setGoalType] = useState<GoalType>('maintain')
  const [targetWeightKg, setTargetWeightKg] = useState<number>(70)

  // Если онбординг уже завершён — в дашборд
  if (user?.onboardingCompleted) {
    return <Navigate to="/dashboard" replace />
  }

  const bmr = calcBmr({ gender, age, heightCm, weightKg })
  const tdee = calcTdee(bmr, activityLevel)
  const dailyCalories = calcDailyCalories(tdee, goalType)

  const steps = ['Personal', 'Body', 'Goal', 'Summary']

  const canNext = () => {
    if (step === 0) return age >= 12 && age <= 100 && heightCm >= 100 && heightCm <= 250
    if (step === 1) return weightKg >= 30 && weightKg <= 300
    if (step === 2) return goalType !== 'lose' || targetWeightKg < weightKg
    return true
  }

  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1))
  const back = () => setStep((s) => Math.max(s - 1, 0))

  const finish = () => {
    const payload: OnboardingPayload = {
      gender,
      age,
      heightCm,
      weightKg,
      activityLevel,
      goalType,
      targetWeightKg: goalType === 'maintain' ? weightKg : targetWeightKg,
      dailyCalorieGoal: dailyCalories,
    }
    complete.mutate(payload, {
      onSuccess: () => navigate('/dashboard', { replace: true }),
    })
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-bg-page px-5 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Welcome to Lory
          </p>
          <h1 className="mt-2 font-serif text-3xl text-text-primary">
            Let’s set up your journal
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            Step {step + 1} of {steps.length} — {steps[step]}
          </p>
          <div className="mt-4 flex gap-1.5">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i <= step ? 'bg-accent' : 'bg-surface-muted'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={shouldReduceMotion ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, x: -24 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              {step === 0 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">
                      Gender
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['female', 'male', 'other'] as Gender[]).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setGender(g)}
                          className={`rounded-lg border px-3 py-2 text-sm capitalize transition-colors ${
                            gender === g
                              ? 'border-accent bg-accent-soft text-accent'
                              : 'border-border text-text-secondary hover:border-accent/50'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-1.5">
                        Age
                      </label>
                      <input
                        type="number"
                        value={age}
                        onChange={(e) => setAge(Number(e.target.value))}
                        className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-1.5">
                        Height (cm)
                      </label>
                      <input
                        type="number"
                        value={heightCm}
                        onChange={(e) => setHeightCm(Number(e.target.value))}
                        className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">
                      Current weight (kg)
                    </label>
                    <input
                      type="number"
                      value={weightKg}
                      onChange={(e) => setWeightKg(Number(e.target.value))}
                      className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">
                      Activity level
                    </label>
                    <select
                      value={activityLevel}
                      onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                      className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                    >
                      {(Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {ACTIVITY_LABELS[lvl]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">
                      Your goal
                    </label>
                    <div className="space-y-2">
                      {(Object.keys(GOAL_LABELS) as GoalType[]).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setGoalType(g)}
                          className={`w-full rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                            goalType === g
                              ? 'border-accent bg-accent-soft text-accent'
                              : 'border-border text-text-secondary hover:border-accent/50'
                          }`}
                        >
                          {GOAL_LABELS[g]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {goalType !== 'maintain' && (
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-1.5">
                        Target weight (kg)
                      </label>
                      <input
                        type="number"
                        value={targetWeightKg}
                        onChange={(e) => setTargetWeightKg(Number(e.target.value))}
                        className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                      />
                    </div>
                  )}
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <p className="text-sm text-text-secondary">
                    Based on your data, here’s your daily calorie target:
                  </p>
                  <div className="rounded-xl bg-accent-soft p-4 text-center">
                    <p className="text-3xl font-serif text-accent">
                      {dailyCalories} <span className="text-base">kcal</span>
                    </p>
                    <p className="mt-1 text-xs text-text-secondary">
                      BMR {Math.round(bmr)} · TDEE {Math.round(tdee)}
                    </p>
                  </div>
                  <p className="text-xs text-text-secondary">
                    You can adjust this later in your profile settings.
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={back}
              disabled={step === 0}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-text-secondary hover:text-text-primary disabled:opacity-0"
            >
              <ArrowLeft size={16} /> Back
            </button>

            {step < steps.length - 1 ? (
              <Button
                type="button"
                onClick={next}
                disabled={!canNext()}
                className="w-auto px-5"
              >
                <span className="inline-flex items-center gap-2">
                  Next <ArrowRight size={16} />
                </span>
              </Button>
            ) : (
              <Button
                type="button"
                onClick={finish}
                disabled={complete.isPending}
                className="w-auto px-5"
              >
                <span className="inline-flex items-center gap-2">
                  {complete.isPending ? 'Saving…' : 'Start journal'}
                  {!complete.isPending && <ArrowRight size={16} />}
                </span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}