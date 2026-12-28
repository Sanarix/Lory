import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { GuestRoute } from './guards/GuestRoute'
import { ProtectedRoute } from './guards/ProtectedRoute'
import { OnboardingGuard } from './guards/OnboardingGuard'
import { AppLayout } from '@/widgets/app-layout'
import { AuthLayout } from '@/widgets/auth-layout'
import { PageLoader } from '@/shared/ui/PageLoader'

const LoginPage = lazy(() => import ('@/pages/login'))
const RegisterPage = lazy(() => import ('@/pages/register'))
const OnboardingPage = lazy(() => import ('@/pages/onboarding'))
const DashboardPage = lazy(() => import ('@/pages/dashboard'))
const AddFoodPage = lazy(() => import('@/pages/add-food'))
const DishBuilderPage = lazy(() => import('@/pages/dishbuilder'))
const FoodDiaryPage = lazy(() => import('@/pages/diary'))
const ProfilePage = lazy(() => import('@/pages/profile'))
const ProgressPage = lazy(() => import('@/pages/progress'))
const WeightEntryPage = lazy(() => import('@/pages/weight'))
const NotFoundPage = lazy(() => import('@/pages/not-found'))
const ForgotPasswordPage = lazy(() => import('@/pages/forgot-password'))
const ResetPasswordPage = lazy(() => import('@/pages/reset-password'))

const withSuspense = (node: React.ReactNode) => {
  return <Suspense fallback={<PageLoader />}>{node}</Suspense>
}

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: withSuspense(<LoginPage />) },
          { path: '/register', element: withSuspense(<RegisterPage />) },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      { path: '/onboarding', element: withSuspense(<OnboardingPage />) },
      {
        element: <OnboardingGuard />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: '/', element: <Navigate to="/dashboard" replace /> },
              { path: '/dashboard', element: withSuspense(<DashboardPage />) },
              { path: '/food/add', element: withSuspense(<AddFoodPage />) },
              { path: '/food/add/new', element: withSuspense(<DishBuilderPage />) },
              { path: '/diary', element: withSuspense(<FoodDiaryPage />) },
              { path: '/diary/:date', element: withSuspense(<FoodDiaryPage />) },
              { path: '/profile', element: withSuspense(<ProfilePage />) },
              { path: '/progress', element: withSuspense(<ProgressPage />) },
              { path: '/weight', element: withSuspense(<WeightEntryPage />) },
              { path: '/forgot-password', element: withSuspense(<ForgotPasswordPage />) },
              { path: '/reset-password', element: withSuspense(<ResetPasswordPage />) },
              { path: '*', element: withSuspense(<NotFoundPage />) },
            ],
          },
        ],
      },
    ],
  }
])