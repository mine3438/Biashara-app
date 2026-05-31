import { Navigate, createBrowserRouter } from 'react-router-dom'
import { AppShell } from '@/components/layout/app-shell'
import { ForgotPasswordPage } from '@/features/auth/forgot-password-page'
import { LoginPage } from '@/features/auth/login-page'
import { LogoutPage } from '@/features/auth/logout-page'
import { ProtectedRoute } from '@/features/auth/protected-route'
import { PublicOnlyRoute } from '@/features/auth/public-only-route'
import { RegisterPage } from '@/features/auth/register-page'
import { BusinessProvider } from '@/features/business/business-provider'
import { OnboardingPage } from '@/features/business/onboarding-page'
import { RequireBusiness } from '@/features/business/require-business'
import { TransactionsPage } from '@/features/transactions/transactions-page'
import {
  DashboardPage,
  DebtsPage,
  ReportsPage,
  SettingsPage,
  SmsImportPage,
} from '@/routes/placeholder-pages'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <BusinessProvider />,
        children: [
          { path: '/onboarding', element: <OnboardingPage /> },
          { path: '/logout', element: <LogoutPage /> },
          {
            element: <RequireBusiness />,
            children: [
              {
                path: '/',
                element: <AppShell />,
                children: [
                  { path: '/dashboard', element: <DashboardPage /> },
                  { path: '/transactions', element: <TransactionsPage /> },
                  { path: '/debts', element: <DebtsPage /> },
                  { path: '/reports', element: <ReportsPage /> },
                  { path: '/sms-import', element: <SmsImportPage /> },
                  { path: '/settings', element: <SettingsPage /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
])
