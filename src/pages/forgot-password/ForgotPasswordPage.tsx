import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft } from 'lucide-react'
import { useForgotPassword } from '@/features/auth/api/useForgotPassword'
import { ApiError } from '@/shared/api/http'

export function ForgotPasswordPage() {
  const forgot = useForgotPassword()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) {
      setError('Enter your email')
      return
    }
    setError(null)

    forgot.mutate(
      { email: email.trim() },
      {
        onSuccess: () => setSent(true),
        onError: (e) => {
          if (e instanceof ApiError) setError(e.message)
          else setError('Failed to send reset link')
        },
      },
    )
  }

  if (sent) {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Your Lory account
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl text-text-primary">
            Check your email
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            If an account exists for{' '}
            <span className="font-medium">{email}</span>, a reset link has been
            sent. The link is valid for 30 minutes.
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
          Reset your password
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          Enter the email on your account and we’ll send a password reset link.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-primary">
            Email address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-error-soft px-3 py-2 text-sm text-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={forgot.isPending}
          className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
        >
          <span className="inline-flex items-center justify-center gap-2">
            {forgot.isPending ? 'Sending…' : 'Send reset link'}
            {!forgot.isPending && <ArrowRight size={16} />}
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