import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
        Lory / 404
      </p>
      <h1 className="mt-3 font-serif text-5xl">Page not found</h1>
      <p className="mt-3 max-w-md text-sm text-text-secondary">
        The page you’re looking for doesn’t exist or was moved.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
      >
        Back to dashboard
      </Link>
    </div>
  )
}