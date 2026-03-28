import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      textAlign: 'center',
      padding: '24px',
    }}>
      <div style={{
        fontSize: '96px',
        fontWeight: 900,
        color: 'var(--color-primary)',
        lineHeight: 1,
        opacity: 0.15,
        marginBottom: '-20px',
        userSelect: 'none',
      }}>
        404
      </div>
      <div style={{
        width: 80, height: 80,
        background: 'var(--color-primary-light)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '20px',
        fontSize: '36px',
      }}>
        🔍
      </div>
      <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--color-text)', marginBottom: '8px' }}>
        Page Not Found
      </h2>
      <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', maxWidth: '360px', lineHeight: 1.6, marginBottom: '28px' }}>
        The page you're looking for doesn't exist or has been moved to another location.
      </p>
      <div style={{ display: 'flex', gap: '12px' }}>
        <Link to="/" className="btn btn-primary">
          <Home size={16} /> Go to Dashboard
        </Link>
        <button
          className="btn btn-secondary"
          onClick={() => window.history.back()}
        >
          <ArrowLeft size={16} /> Go Back
        </button>
      </div>
    </div>
  )
}
