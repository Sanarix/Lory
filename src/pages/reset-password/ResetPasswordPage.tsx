import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, ChevronLeft, Eye, EyeOff } from 'lucide-react'
import { useResetPassword } from '@/features/auth/api/useResetPassword'
import { ApiError } from '@/shared/api/http'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''

  const reset = useResetPassword()
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!token) {
      setError('Reset token is missing or invalid')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setError(null)

    reset.mutate(
      { token, newPassword: password },
      {
        onSuccess: () => {
          setDone(true)
          setTimeout(() => navigate('/login', { replace: true }), 1200)
        },
        onError: (e) => {
          if (e instanceof ApiError) setError(e.message)
          else setError('Failed to reset password')
        },
      },
    )
  }

  if (done) {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Your Lory account
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl text-text-primary">
            Password updated
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            You’ll be redirected to log in with your new password.
          </p>
        </div>

        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-sm text-accent hover:bg-accent-soft"
        >
          <ChevronLeft size={16} />
          Back to log in
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Your Lory account
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl text-text-primary">
          Set a new password
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          Choose a new password for your Lory account. At least 8 characters.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-primary">
            New password
          </label>
          <div className="relative">
            <input
              type={show ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 pr-10 text-sm text-text-primary placeholder:text-text-secondary/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute inset-y-0 right-3 flex items-center text-text-secondary hover:text-text-primary"
              aria-label={show ? 'Hide password' : 'Show password'}
            >
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {!token && (
          <p className="rounded-lg bg-error-soft px-3 py-2 text-sm text-error">
            Reset token is missing. Open the link from your email again.
          </p>
        )}

        {error && (
          <p className="rounded-lg bg-error-soft px-3 py-2 text-sm text-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={reset.isPending}
          className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
        >
          <span className="inline-flex items-center justify-center gap-2">
            {reset.isPending ? 'Saving…' : 'Reset password'}
            {!reset.isPending && <ArrowRight size={16} />}
          </span>
        </button>
      </form>

      <Link
        to="/login"
        className="inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-sm text-accent hover:bg-accent-soft"
      >
        <ChevronLeft size={16} />
        Back to log in
      </Link>
    </div>
  )
}