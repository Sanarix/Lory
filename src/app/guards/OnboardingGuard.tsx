import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from '@/entities/user'

export function OnboardingGuard() {
  const user = useAuthStore((s) => s.user)

  if (user && !user.onboardingCompleted) {
    return <Navigate to='/onboarding' replace/>
  }
  return <Outlet />
}