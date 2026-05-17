import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Spinner from '@/components/atoms/Spinner'
import ToastContainer from '@/components/atoms/Toast/ToastContainer'
import { useAuth } from '@/features/auth/useAuth'
import { useCouple } from '@/features/pairing/useCouple'
import AuthErrorBoundary from '@/features/auth/AuthErrorBoundary'
import PairingErrorBoundary from '@/features/pairing/PairingErrorBoundary'
import FilterErrorBoundary from '@/features/filter/FilterErrorBoundary'
import SwipeErrorBoundary from '@/features/swipe/SwipeErrorBoundary'
import SwipePage from '@/features/swipe/SwipePage'

const AuthPage    = lazy(() => import('@/features/auth/AuthPage'))
const PairingPage = lazy(() => import('@/features/pairing/PairingPage'))
const FilterPage  = lazy(() => import('@/features/filter/FilterPage'))

const PageLoader = () => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    height: '100dvh', background: 'var(--color-canvas-base)',
  }}>
    <Spinner size={36} color="var(--color-brand-base)" label="Loading…" />
  </div>
)

function SwipeGuard({ userId, partnerName }: { userId: string; partnerName?: string }) {
  const { couple, isLoading } = useCouple(userId)

  if (isLoading) return <PageLoader />
  if (!couple) return <Navigate to="/pair" replace />

  return (
    <SwipeErrorBoundary>
      <SwipePage userId={userId} coupleId={couple.id} partnerName={partnerName} />
    </SwipeErrorBoundary>
  )
}

function AuthenticatedRoutes({ userId, partnerName }: { userId: string; partnerName?: string }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/auth" element={<Navigate to="/pair" replace />} />

        <Route
          path="/pair"
          element={
            <PairingErrorBoundary>
              <PairingPage userId={userId} />
            </PairingErrorBoundary>
          }
        />

        <Route
          path="/filter"
          element={
            <FilterErrorBoundary>
              <FilterPage />
            </FilterErrorBoundary>
          }
        />

        <Route
          path="/swipe"
          element={<SwipeGuard userId={userId} partnerName={partnerName} />}
        />

        <Route path="*" element={<Navigate to="/pair" replace />} />
      </Routes>
    </Suspense>
  )
}

function AppRoutes() {
  const { user, profile, isInitialized } = useAuth()

  if (!isInitialized) return <PageLoader />

  if (!user) {
    return (
      <AuthErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/auth" element={<AuthPage />} />
            <Route path="*" element={<Navigate to="/auth" replace />} />
          </Routes>
        </Suspense>
      </AuthErrorBoundary>
    )
  }

  return <AuthenticatedRoutes userId={user.id} partnerName={profile?.username} />
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
      <ToastContainer />
    </BrowserRouter>
  )
}
