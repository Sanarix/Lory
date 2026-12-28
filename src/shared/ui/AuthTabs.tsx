import { Link, useLocation } from 'react-router-dom'

export function AuthTabs() {
  const { pathname } = useLocation()
  const isLogin = pathname === '/login'

  return (
    <div className="grid grid-cols-2 rounded-xl bg-surface-muted p-1">
      <Link
        to="/login"
        className={`rounded-lg py-2 text-center text-sm font-medium transition-colors ${
          isLogin ? 'bg-surface text-accent shadow-sm' : 'text-text-secondary hover:text-text-primary'
        }`}
      >
        Log in
      </Link>
      <Link
        to="/register"
        className={`rounded-lg py-2 text-center text-sm font-medium transition-colors ${
          !isLogin ? 'bg-surface text-accent shadow-sm' : 'text-text-secondary hover:text-text-primary'
        }`}
      >
        Register
      </Link>
    </div>
  )
}