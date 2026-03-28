import { Navigate, useLocation } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import { PageLoader } from '../components/UI/Loader'

export default function ProtectedRoute({ children, requiredFeature }) {
  const { isAuthenticated, loading, hasFeature } = useAuth()
  const location = useLocation()

  if (loading) {
    return <PageLoader />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requiredFeature && !hasFeature(requiredFeature)) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        gap: '12px',
        textAlign: 'center',
        color: 'var(--color-text-muted)',
      }}>
        <div style={{ fontSize: '64px' }}>🔒</div>
        <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-text)' }}>Access Denied</h2>
        <p style={{ fontSize: '14px', maxWidth: '400px' }}>
          You don't have permission to view this page. Contact your administrator if you believe this is an error.
        </p>
      </div>
    )
  }

  return children
}
