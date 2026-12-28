import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { User as UserIcon } from 'lucide-react'
import { useAuthStore } from '@/entities/user'
import { useUpdateMe } from '@/features/edit-profile'
import { useLogout } from '@/features/auth'
import { useTheme } from '@/app/providers/ThemeProvider'
import { calcBmr, calcTdee, calcDailyCalories } from '@/shared/lib/nutrition'
import { ApiError } from '@/shared/api/http'
import type { ActivityLevel, Gender, GoalType } from '@/shared/types/domain'

const schema = z.object({
  name: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  age: z.number().min(10).max(120).optional(),
  heightCm: z.number().min(50).max(250).optional(),
  weightKg: z.number().min(20).max(300).optional(),
  activityLevel: z
    .enum(['sedentary', 'light', 'moderate', 'active', 'very_active'])
    .optional(),
  goalType: z.enum(['lose', 'maintain', 'gain']).optional(),
  targetWeightKg: z.number().min(20).max(300).optional(),
  dailyCalorieGoal: z.number().min(500).max(10000).optional(),
})

type FormValues = z.infer<typeof schema>

const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sedentary',
  light: 'Light',
  moderate: 'Moderately active',
  active: 'Active',
  very_active: 'Very active',
}

const GOAL_LABELS: Record<GoalType, string> = {
  lose: 'Lose weight',
  maintain: 'Maintain',
  gain: 'Gain weight',
}

export function ProfilePage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const updateMe = useUpdateMe()
  const logout = useLogout()
  const { theme, toggleTheme } = useTheme()

  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name ?? '',
      gender: user?.gender ?? 'female',
      age: user?.age ?? 30,
      heightCm: user?.heightCm ?? 170,
      weightKg: user?.weightKg ?? 70,
      activityLevel: user?.activityLevel ?? 'moderate',
      goalType: user?.goalType ?? 'maintain',
      targetWeightKg: user?.targetWeightKg ?? 70,
      dailyCalorieGoal: user?.dailyCalorieGoal ?? 2000,
    },
  })

  useEffect(() => {
    if (!user) return
    setValue('name', user.name ?? '')
    setValue('gender', user.gender ?? 'female')
    setValue('age', user.age ?? 30)
    setValue('heightCm', user.heightCm ?? 170)
    setValue('weightKg', user.weightKg ?? 70)
    setValue('activityLevel', user.activityLevel ?? 'moderate')
    setValue('goalType', user.goalType ?? 'maintain')
    setValue('targetWeightKg', user.targetWeightKg ?? 70)
    setValue('dailyCalorieGoal', user.dailyCalorieGoal ?? 2000)
  }, [user, setValue])

  const recalculateGoal = () => {
    const gender = (watch('gender') ?? 'female') as Gender
    const age = Number(watch('age'))
    const heightCm = Number(watch('heightCm'))
    const weightKg = Number(watch('weightKg'))
    const activity = (watch('activityLevel') ?? 'moderate') as ActivityLevel
    const goal = (watch('goalType') ?? 'maintain') as GoalType

    if (!age || !heightCm || !weightKg) return

    const bmr = calcBmr({ gender, age, heightCm, weightKg })
    const tdee = calcTdee(bmr, activity)
    const daily = calcDailyCalories(tdee, goal)
    setValue('dailyCalorieGoal', daily, { shouldDirty: true })
  }

  const onSubmit = (values: FormValues) => {
    setError(null)
    setSaved(false)

    updateMe.mutate(values, {
      onSuccess: () => setSaved(true),
      onError: (e) => {
        if (e instanceof ApiError) setError(e.message)
        else setError('Failed to save profile')
      },
    })
  }

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => navigate('/login', { replace: true }),
    })
  }

  if (!user) return null

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          Food journal / profile
        </p>
        <h1 className="mt-2 font-serif text-4xl">Profile & settings</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Manage your account, goals, and preferences.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Account */}
          <section className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
                <UserIcon size={18} />
              </span>
              <h2 className="text-lg font-semibold">
                {user.name || 'Your account'}
              </h2>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Full name</label>
                <input
                  {...register('name')}
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Email address
                </label>
                <input
                  value={user.email}
                  disabled
                  className="w-full rounded-lg border border-border bg-surface-muted px-3.5 py-2.5 text-sm text-text-secondary"
                />
              </div>
            </div>
          </section>

          {/* Body & goal */}
          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-serif text-xl">Body & goal</h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Height (cm)</label>
                <input
                  type="number"
                  {...register('heightCm', { valueAsNumber: true })}
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Current weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  {...register('weightKg', { valueAsNumber: true })}
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Goal weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  {...register('targetWeightKg', { valueAsNumber: true })}
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Daily target (kcal)
                </label>
                <input
                  type="number"
                  {...register('dailyCalorieGoal', { valueAsNumber: true })}
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Age</label>
                <input
                  type="number"
                  {...register('age', { valueAsNumber: true })}
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
                />
                {errors.age && (
                  <p className="mt-1 text-xs text-error">{errors.age.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">Gender</label>
                <select
                  {...register('gender')}
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Activity level
                </label>
                <select
                  {...register('activityLevel')}
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
                >
                  {(Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map((a) => (
                    <option key={a} value={a}>
                      {ACTIVITY_LABELS[a]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">Goal type</label>
                <select
                  {...register('goalType')}
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm"
                >
                  {(Object.keys(GOAL_LABELS) as GoalType[]).map((g) => (
                    <option key={g} value={g}>
                      {GOAL_LABELS[g]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={recalculateGoal}
              className="mt-4 rounded-lg border border-border px-3 py-2 text-xs text-accent hover:bg-accent-soft"
            >
              Recalculate daily target
            </button>
          </section>
        </div>

       {/* Preferences */}
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="font-serif text-xl">Preferences</h2>

          <div className="mt-4 flex items-center justify-between py-2">
            <span className="text-sm">Dark theme</span>
            <button
              type="button"
              onClick={toggleTheme}
              role="switch"
              aria-checked={theme === 'dark'}
              className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${
                theme === 'dark'
                  ? 'border-accent bg-accent'
                  : 'border-border bg-[#E5DAD2]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                  theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </section>

        {error && (
          <p className="rounded-lg bg-error-soft px-3 py-2 text-sm text-error">
            {error}
          </p>
        )}
        {saved && (
          <p className="rounded-lg bg-success-soft px-3 py-2 text-sm text-success">
            Profile updated.
          </p>
        )}

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleLogout}
            disabled={logout.isPending}
            className="rounded-lg border border-border px-4 py-2 text-sm text-accent hover:bg-accent-soft disabled:opacity-50"
          >
            {logout.isPending ? 'Logging out…' : 'Log out'}
          </button>

          <button
            type="submit"
            disabled={isSubmitting || updateMe.isPending}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
          >
            {updateMe.isPending ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}