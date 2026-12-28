import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import { Input } from '@/shared/ui/Input'
import { Button } from '@/shared/ui/Button'
import { AuthTabs } from '@/shared/ui/AuthTabs'
import { useRegister } from '@/features/auth/api/useRegister'
import { ApiError } from '@/shared/api/http'

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'At least 8 characters'),
})

type FormValues = z.infer<typeof schema>

export function RegisterPage() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const registerMutation = useRegister()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = (values: FormValues) => {
    registerMutation.mutate(values, {
      onSuccess: () => navigate('/onboarding', { replace: true }),
      onError: (err) => {
        if (err instanceof ApiError && err.status === 409) {
          setError('email', { message: 'This email is already registered' })
        } else if (err instanceof ApiError) {
          setError('root', { message: err.message })
        } else {
          setError('root', { message: 'Something went wrong' })
        }
      },
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Your Lory account
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl text-text-primary">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          Start your food journal and make your first entry.
        </p>
      </div>

      <AuthTabs />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Full name"
          placeholder="Alex Morgan"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          error={errors.password?.message}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="text-text-secondary hover:text-text-primary"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
          {...register('password')}
        />

        {errors.root && (
          <p className="rounded-lg bg-error-soft px-3 py-2 text-sm text-error">
            {errors.root.message}
          </p>
        )}

        <Button type="submit" disabled={registerMutation.isPending} className="mt-2">
          <span className="inline-flex items-center justify-center gap-2">
            {registerMutation.isPending ? 'Creating account…' : 'Create account'}
            {!registerMutation.isPending && <ArrowRight size={16} />}
          </span>
        </Button>
      </form>

      <p className="text-center text-sm text-text-secondary">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-accent hover:underline">
          Log in
        </Link>
      </p>
    </div>
  )
}