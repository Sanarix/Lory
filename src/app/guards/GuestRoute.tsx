import { Navigate, Outlet } from 'react-router-dom'
import {useAuthStore} from '@/entities/user'
import { PageLoader } from '@/shared/ui/PageLoader'

export function GuestRoute() {
  const status = useAuthStore((s) => s.status)
  if (status === 'loading') return <PageLoader/>
  if (status === 'authenticated') return <Navigate to="/dashboard" replace/>
  return <Outlet />
}