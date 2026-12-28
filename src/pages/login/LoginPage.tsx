import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import { Input } from '@/shared/ui/Input'
import { Button } from '@/shared/ui/Button'
import { AuthTabs } from '@/shared/ui/AuthTabs'
import { useLogin } from '@/features/auth/api/useLogin'
import { ApiError } from '@/shared/api/http'

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

type FormValues = z.infer<typeof schema>

export function LoginPage() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const login = useLogin()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = (values: FormValues) => {
    login.mutate(values, {
      onSuccess: () => navigate('/dashboard', { replace: true }),
      onError: (err) => {
        if (err instanceof ApiError) {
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
          Welcome back.
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          Log in to keep tracking your meals and progress.
        </p>
      </div>

      <AuthTabs />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-text-primary">Password</label>
            <Link to="/forgot-password" className="text-xs font-medium text-accent hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            autoComplete="current-password"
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
        </div>

        {errors.root && (
          <p className="rounded-lg bg-error-soft px-3 py-2 text-sm text-error">
            {errors.root.message}
          </p>
        )}

        <Button type="submit" disabled={login.isPending} className="mt-2">
          <span className="inline-flex items-center justify-center gap-2">
            {login.isPending ? 'Logging in…' : 'Log in'}
            {!login.isPending && <ArrowRight size={16} />}
          </span>
        </Button>
      </form>

      <p className="text-center text-sm text-text-secondary">
        New to Lory?{' '}
        <Link to="/register" className="font-medium text-accent hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}