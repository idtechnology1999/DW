import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'

const config = {
  success: {
    icon: CheckCircle,
    bg: 'var(--color-success-light)',
    border: '#bbf7d0',
    color: '#15803d',
  },
  error: {
    icon: AlertCircle,
    bg: 'var(--color-danger-light)',
    border: '#fecaca',
    color: '#b91c1c',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'var(--color-warning-light)',
    border: '#fde68a',
    color: '#92400e',
  },
  info: {
    icon: Info,
    bg: 'var(--color-info-light)',
    border: '#bfdbfe',
    color: '#1d4ed8',
  },
}

export default function Alert({ type = 'info', message, onClose }) {
  if (!message) return null
  const { icon: Icon, bg, border, color } = config[type] || config.info

  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: '10px',
      padding: '12px 14px',
      borderRadius: 'var(--radius-sm)',
      background: bg,
      border: `1px solid ${border}`,
      color,
      fontSize: '14px',
      marginBottom: '16px',
    }}>
      <Icon size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
      <span style={{ flex: 1, lineHeight: 1.5 }}>{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color,
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            opacity: 0.7,
          }}
          aria-label="Dismiss"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}
