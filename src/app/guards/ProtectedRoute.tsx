import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/entities/user'
import { PageLoader } from '@/shared/ui/PageLoader'

export function ProtectedRoute() {
  const status = useAuthStore((s) => s.status)

  if (status === 'loading') return <PageLoader />
  if (status === 'guest') return <Navigate to='/login' replace/>
  return <Outlet />
}